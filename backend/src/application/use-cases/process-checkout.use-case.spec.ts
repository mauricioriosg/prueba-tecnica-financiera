import { ProcessCheckoutUseCase } from './process-checkout.use-case';
import { Product } from '../../domain/entities/product.entity';
import { ProductRepository } from '../../domain/ports/product-repository.port';
import { InMemoryProductRepository } from '../../infrastructure/repositories/in-memory-product.repository';
import { InMemoryCustomerRepository } from '../../infrastructure/repositories/in-memory-customer.repository';
import { InMemoryDeliveryRepository } from '../../infrastructure/repositories/in-memory-delivery.repository';
import { InMemoryTransactionRepository } from '../../infrastructure/repositories/in-memory-transaction.repository';
import { FakePaymentGateway } from '../../infrastructure/payment/fake-payment.gateway';
import { ConfigurableFeePolicy } from '../services/fee-policy.configurable';
import { TransactionStatus } from '../../domain/value-objects/transaction-status.enum';

const makeFeePolicy = () => new ConfigurableFeePolicy();

describe('ProcessCheckoutUseCase', () => {
  const makeProduct = () =>
    new Product({
      id: 'product-1',
      name: 'Producto Demo',
      description: 'Demo',
      price: 10000,
      stock: 5,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

  it('should complete checkout and return approved transaction', async () => {
    const productRepository = new InMemoryProductRepository([makeProduct()]);
    const customerRepository = new InMemoryCustomerRepository();
    const deliveryRepository = new InMemoryDeliveryRepository();
    const transactionRepository = new InMemoryTransactionRepository();
    const paymentGateway = new FakePaymentGateway({
      status: 'APPROVED',
      paymentReference: 'X',
    });

    const useCase = new ProcessCheckoutUseCase(
      productRepository,
      customerRepository,
      deliveryRepository,
      transactionRepository,
      paymentGateway,
      makeFeePolicy(),
    );

    const result = await useCase.execute({
      productId: 'product-1',
      customer: {
        name: 'Juan',
        email: 'juan@test.com',
        phone: '123456789',
      },
      delivery: {
        address: 'Calle 123',
        city: 'Santiago',
        phone: '123456789',
      },
      payment: {
        cardNumber: '4111111111111111',
        cardHolderName: 'Juan Test',
        expirationMonth: '12',
        expirationYear: '30',
        cvv: '123',
      },
    });

    expect(result.status).toBe(TransactionStatus.APPROVED);
    expect(result.paymentReference).toBe('X');
    expect(result.baseFee).toBe(10000);
    expect(result.deliveryFee).toBe(5000);
    expect(result.total).toBe(15000);
  });

  it('should fail when product does not exist', async () => {
    const useCase = new ProcessCheckoutUseCase(
      new InMemoryProductRepository([]),
      new InMemoryCustomerRepository(),
      new InMemoryDeliveryRepository(),
      new InMemoryTransactionRepository(),
      new FakePaymentGateway(),
      makeFeePolicy(),
    );

    await expect(
      useCase.execute({
        productId: 'missing-product',
        customer: {
          name: 'Juan',
          email: 'juan@test.com',
          phone: '123456789',
        },
        delivery: {
          address: 'Calle 123',
          city: 'Santiago',
          phone: '123456789',
        },
        payment: {
          cardNumber: '4111111111111111',
          cardHolderName: 'Juan Test',
          expirationMonth: '12',
          expirationYear: '30',
          cvv: '123',
        },
      }),
    ).rejects.toThrow('Product not found');
  });

  const makeRequest = () => ({
    productId: 'product-1',
    customer: {
      name: 'Juan',
      email: 'juan@test.com',
      phone: '123456789',
    },
    delivery: {
      address: 'Calle 123',
      city: 'Santiago',
      phone: '123456789',
    },
    payment: {
      cardNumber: '4242424242424242',
      cardHolderName: 'Juan Test',
      expirationMonth: '12',
      expirationYear: '30',
      cvv: '123',
    },
  });

  const makeMockProductRepository = (product: Product): jest.Mocked<ProductRepository> => ({
    findById: jest.fn().mockResolvedValue(product),
    save: jest.fn().mockResolvedValue(product),
    decrementStock: jest.fn().mockResolvedValue(undefined),
  });

  it('decrements product stock when payment status is APPROVED', async () => {
    const productRepository = makeMockProductRepository(makeProduct());
    const useCase = new ProcessCheckoutUseCase(
      productRepository,
      new InMemoryCustomerRepository(),
      new InMemoryDeliveryRepository(),
      new InMemoryTransactionRepository(),
      new FakePaymentGateway({ status: 'APPROVED', paymentReference: 'X' }),
      makeFeePolicy(),
    );

    await useCase.execute(makeRequest());

    expect(productRepository.decrementStock).toHaveBeenCalledTimes(1);
    expect(productRepository.decrementStock).toHaveBeenCalledWith('product-1', 1);
  });

  it('does NOT decrement stock when payment status is DECLINED', async () => {
    const productRepository = makeMockProductRepository(makeProduct());
    const useCase = new ProcessCheckoutUseCase(
      productRepository,
      new InMemoryCustomerRepository(),
      new InMemoryDeliveryRepository(),
      new InMemoryTransactionRepository(),
      new FakePaymentGateway({ status: 'DECLINED', paymentReference: 'X' }),
      makeFeePolicy(),
    );

    await useCase.execute(makeRequest());

    expect(productRepository.decrementStock).not.toHaveBeenCalled();
  });

  it('does NOT decrement stock when payment status is ERROR', async () => {
    const productRepository = makeMockProductRepository(makeProduct());
    const useCase = new ProcessCheckoutUseCase(
      productRepository,
      new InMemoryCustomerRepository(),
      new InMemoryDeliveryRepository(),
      new InMemoryTransactionRepository(),
      new FakePaymentGateway({ status: 'ERROR', paymentReference: 'X' }),
      makeFeePolicy(),
    );

    await useCase.execute(makeRequest());

    expect(productRepository.decrementStock).not.toHaveBeenCalled();
  });

  it('keeps stock consistent (status ERROR) when stock decrement affects 0 rows (race lost)', async () => {
    const product = makeProduct();
    const productRepository = {
      findById: jest.fn().mockResolvedValue(product),
      save: jest.fn().mockResolvedValue(product),
      decrementStock: jest.fn().mockResolvedValue(0),
    } as unknown as ProductRepository;

    const useCase = new ProcessCheckoutUseCase(
      productRepository,
      new InMemoryCustomerRepository(),
      new InMemoryDeliveryRepository(),
      new InMemoryTransactionRepository(),
      new FakePaymentGateway({ status: 'APPROVED', paymentReference: 'X' }),
      makeFeePolicy(),
    );

    const result = await useCase.execute(makeRequest());

    expect(productRepository.decrementStock).toHaveBeenCalled();
    expect(result.status).toBe(TransactionStatus.ERROR);
  });
});
