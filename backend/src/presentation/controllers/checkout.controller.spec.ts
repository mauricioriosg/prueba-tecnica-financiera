import { CheckoutController } from './checkout.controller';
import { ProcessCheckoutUseCase } from '../../application/use-cases/process-checkout.use-case';
import { TransactionStatus } from '../../domain/value-objects/transaction-status.enum';

describe('CheckoutController', () => {
  it('should delegate request to ProcessCheckoutUseCase', async () => {
    const execute = jest.fn().mockResolvedValue({
      transactionId: 'tx-1',
      status: TransactionStatus.APPROVED,
      baseFee: 10000,
      deliveryFee: 5000,
      total: 15000,
      paymentReference: 'PAY-123',
    });

    const useCase = { execute } as unknown as ProcessCheckoutUseCase;
    const quoteUseCase = { execute: jest.fn() } as unknown as import('../../application/use-cases/quote-checkout.use-case').QuoteCheckoutUseCase;
    const idempotency = {
      has: jest.fn().mockReturnValue(false),
      get: jest.fn(),
      set: jest.fn(),
    } as unknown as import('../../application/services/idempotency.store').IdempotencyStore;

    const controller = new CheckoutController(useCase, quoteUseCase, idempotency);

    const request = {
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
    };

    const result = await controller.checkout(request);

    expect(execute).toHaveBeenCalledWith(request);
    expect(result.status).toBe(TransactionStatus.APPROVED);
  });
});
