import { ProcessCheckoutUseCase } from '../use-cases/process-checkout.use-case';
import { CustomerRepository } from '../../domain/ports/customer-repository.port';
import { DeliveryRepository } from '../../domain/ports/delivery-repository.port';
import { PaymentGateway } from '../../domain/ports/payment-gateway.port';
import { ProductRepository } from '../../domain/ports/product-repository.port';
import { TransactionRepository } from '../../domain/ports/transaction-repository.port';
import { FeePolicy } from '../../domain/ports/fee-policy.port';

export function makeProcessCheckoutUseCase(
  productRepository: ProductRepository,
  customerRepository: CustomerRepository,
  deliveryRepository: DeliveryRepository,
  transactionRepository: TransactionRepository,
  paymentGateway: PaymentGateway,
  feePolicy: FeePolicy,
): ProcessCheckoutUseCase {
  return new ProcessCheckoutUseCase(
    productRepository,
    customerRepository,
    deliveryRepository,
    transactionRepository,
    paymentGateway,
    feePolicy,
  );
}
