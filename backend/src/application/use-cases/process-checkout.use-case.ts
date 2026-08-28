import { randomUUID } from 'crypto';
import { Customer } from '../../domain/entities/customer.entity';
import { Delivery } from '../../domain/entities/delivery.entity';
import { Product } from '../../domain/entities/product.entity';
import { Transaction } from '../../domain/entities/transaction.entity';
import { CustomerRepository } from '../../domain/ports/customer-repository.port';
import { DeliveryRepository } from '../../domain/ports/delivery-repository.port';
import {
  CreatePaymentRequest,
  PaymentGateway,
  PaymentStatus,
} from '../../domain/ports/payment-gateway.port';
import { ProductRepository } from '../../domain/ports/product-repository.port';
import { TransactionRepository } from '../../domain/ports/transaction-repository.port';
import { FeePolicy } from '../../domain/ports/fee-policy.port';
import { TransactionStatus } from '../../domain/value-objects/transaction-status.enum';
import { ProcessCheckoutRequest } from '../dto/process-checkout.request';
import { ProcessCheckoutResponse } from '../dto/process-checkout.response';
import { ApplicationError } from '../errors/application.error';
import { validateProcessCheckoutRequest } from '../services/process-checkout.validator';
import { enforceCardRop } from '../services/rop.service';

export class ProcessCheckoutUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly customerRepository: CustomerRepository,
    private readonly deliveryRepository: DeliveryRepository,
    private readonly transactionRepository: TransactionRepository,
    private readonly paymentGateway: PaymentGateway,
    private readonly feePolicy: FeePolicy,
  ) {}

  async execute(
    request: ProcessCheckoutRequest,
  ): Promise<ProcessCheckoutResponse> {
    validateProcessCheckoutRequest(request);
    // ROP: validamos la tarjeta (Luhn) antes de cualquier cosa.
    enforceCardRop(request.payment.cardNumber);

    const product = await this.requireProductWithStock(request.productId);

    const customer = await this.customerRepository.save(
      new Customer({
        id: randomUUID(),
        name: request.customer.name,
        email: request.customer.email,
        phone: request.customer.phone,
        createdAt: new Date(),
      }),
    );

    const delivery = await this.deliveryRepository.save(
      new Delivery({
        id: randomUUID(),
        customerId: customer.id,
        address: request.delivery.address,
        city: request.delivery.city,
        phone: request.delivery.phone,
        status: 'PENDING',
        createdAt: new Date(),
      }),
    );

    const { baseFee, deliveryFee } = this.feePolicy.calculate({
      price: product.price,
      quantity: 1,
    });
    const total = baseFee + deliveryFee;

    const pendingTransaction = await this.transactionRepository.save(
      new Transaction({
        id: randomUUID(),
        productId: request.productId,
        customerId: customer.id,
        deliveryId: delivery.id,
        subtotal: product.price,
        baseFee,
        deliveryFee,
        total,
        status: TransactionStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    );

    const paymentRequest: CreatePaymentRequest = {
      transactionId: pendingTransaction.id,
      reference: pendingTransaction.id,
      amount: total,
      currency: 'COP',
      customerEmail: customer.email,
      card: {
        number: request.payment.cardNumber,
        holderName: request.payment.cardHolderName,
        expirationMonth: request.payment.expirationMonth,
        expirationYear: request.payment.expirationYear,
        cvv: request.payment.cvv,
      },
    };

    const paymentResult = await this.paymentGateway.createPayment(paymentRequest);

    let finalStatus: PaymentStatus = paymentResult.status;
    if (paymentResult.status === 'APPROVED') {
      const affected = await this.productRepository.decrementStock(product.id, 1);
      // Race-condition guard (spec §16): si la fila no se actualizó porque el
      // stock ya era 0, NO dejamos stock negativo. Mantenemos el stock consistente
      // y marcamos la transacción como ERROR en lugar de APPROVED.
      if (affected === 0) {
        finalStatus = 'ERROR';
      }
    }

    const finalTransaction = await this.transactionRepository.update(
      this.resolveFinalTransaction(pendingTransaction, finalStatus, paymentResult.paymentReference),
    );

    return {
      transactionId: finalTransaction.id,
      status: finalTransaction.status,
      baseFee,
      deliveryFee,
      total,
      paymentReference: paymentResult.paymentReference,
    };
  }

  private async requireProductWithStock(productId: string): Promise<Product> {
    const product = await this.productRepository.findById(productId);

    if (!product) {
      throw new ApplicationError('Product not found', 'PRODUCT_NOT_FOUND', 404);
    }

    if (!product.hasStock()) {
      throw new ApplicationError('Product without stock', 'PRODUCT_OUT_OF_STOCK', 409);
    }

    return product;
  }

  private resolveFinalTransaction(
    transaction: Transaction,
    status: 'APPROVED' | 'DECLINED' | 'ERROR',
    paymentReference?: string,
  ): Transaction {
    switch (status) {
      case 'APPROVED':
        return transaction.markApproved(paymentReference);
      case 'DECLINED':
        return transaction.markDeclined(paymentReference);
      default:
        return transaction.markError(paymentReference);
    }
  }
}
