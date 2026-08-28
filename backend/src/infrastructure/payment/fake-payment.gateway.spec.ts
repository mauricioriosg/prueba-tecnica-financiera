import { FakePaymentGateway } from './fake-payment.gateway';
import { CreatePaymentRequest } from '../../domain/ports/payment-gateway.port';

const makeRequest = (cardNumber: string): CreatePaymentRequest => ({
  transactionId: 'tx-1',
  reference: 'ref-1',
  amount: 15000,
  currency: 'COP',
  customerEmail: 'juan@test.com',
  card: {
    number: cardNumber,
    holderName: 'Juan Test',
    expirationMonth: '12',
    expirationYear: '25',
    cvv: '123',
  },
});

describe('FakePaymentGateway', () => {
  it('approves the sandbox APPROVED card', async () => {
    const gateway = new FakePaymentGateway();
    const result = await gateway.createPayment(makeRequest('4242424242424242'));

    expect(result.status).toBe('APPROVED');
    expect(result.paymentReference).toMatch(/^SIM-/);
  });

  it('declines the sandbox DECLINED card', async () => {
    const gateway = new FakePaymentGateway();
    const result = await gateway.createPayment(makeRequest('4111111111111111'));

    expect(result.status).toBe('DECLINED');
    expect(result.paymentReference).toMatch(/^SIM-/);
  });

  it('errors on any other card', async () => {
    const gateway = new FakePaymentGateway();
    const result = await gateway.createPayment(makeRequest('5555666677778888'));

    expect(result.status).toBe('ERROR');
    expect(result.message).toBe('Invalid test card');
  });
});
