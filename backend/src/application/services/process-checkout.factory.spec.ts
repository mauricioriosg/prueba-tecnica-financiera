import { makeProcessCheckoutUseCase } from './process-checkout.factory';
import { ProcessCheckoutUseCase } from '../use-cases/process-checkout.use-case';
import { ConfigurableFeePolicy } from './fee-policy.configurable';
import { FakePaymentGateway } from '../../infrastructure/payment/fake-payment.gateway';

describe('makeProcessCheckoutUseCase', () => {
  it('returns a ProcessCheckoutUseCase wired with the provided dependencies', () => {
    const productRepository = {} as any;
    const customerRepository = {} as any;
    const deliveryRepository = {} as any;
    const transactionRepository = {} as any;
    const paymentGateway = new FakePaymentGateway();
    const feePolicy = new ConfigurableFeePolicy();

    const useCase = makeProcessCheckoutUseCase(
      productRepository,
      customerRepository,
      deliveryRepository,
      transactionRepository,
      paymentGateway,
      feePolicy,
    );

    expect(useCase).toBeInstanceOf(ProcessCheckoutUseCase);
  });
});
