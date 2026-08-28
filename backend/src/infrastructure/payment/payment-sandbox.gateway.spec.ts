jest.mock('axios', () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
    get: jest.fn(),
  },
}));

import axios from 'axios';
import { webcrypto } from 'node:crypto';
import { PaymentSandboxGateway } from './payment-sandbox.gateway';
import { CreatePaymentRequest } from '../../domain/ports/payment-gateway.port';
import { buildIntegritySignature } from './sandbox-integrity.util';

const mockedAxios = axios as unknown as { post: jest.Mock; get: jest.Mock };

// A real RSA public key PEM so the JWE encryption step (which imports the key)
// succeeds inside the gateway before the HTTP calls are mocked.
let REAL_PUBLIC_KEY_PEM = '';

beforeAll(async () => {
  const kp = (await webcrypto.subtle.generateKey(
    { name: 'RSA-OAEP', hash: 'SHA-256', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) },
    true,
    ['encrypt', 'decrypt'],
  )) as any;
  const spki = await webcrypto.subtle.exportKey('spki', kp.publicKey);
  REAL_PUBLIC_KEY_PEM = '-----BEGIN PUBLIC KEY-----\n' + Buffer.from(spki).toString('base64') + '\n-----END PUBLIC KEY-----';
});

const makeRequest = (overrides: Partial<CreatePaymentRequest> = {}): CreatePaymentRequest => ({
  transactionId: 'tx-1',
  reference: 'ref-1',
  amount: 15000,
  currency: 'COP',
  customerEmail: 'juan@test.com',
  card: {
    number: '4242424242424242',
    holderName: 'Juan Test',
    expirationMonth: '12',
    expirationYear: '29',
    cvv: '123',
  },
  ...overrides,
});

const configure = () => {
  process.env.PAYMENT_API_URL = 'https://sandbox.pagos.example/v1';
  process.env.PAYMENT_PUBLIC_KEY = 'pub_test_x';
  process.env.PAYMENT_PRIVATE_KEY = 'prv_test_y';
  process.env.PAYMENT_INTEGRITY_SECRET = 'test_integrity_z';
  delete process.env.PAYMENT_ACCEPTANCE_TOKEN;
};

const MERCHANT_RESPONSE = {
  data: { data: { presigned_acceptance: { acceptance_token: 'acc_tok_1' } } },
};

const keyResponse = () => ({ data: { data: { publicKey: REAL_PUBLIC_KEY_PEM } } });

describe('PaymentSandboxGateway', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('returns ERROR without calling the network when not configured', async () => {
    delete process.env.PAYMENT_PUBLIC_KEY;
    delete process.env.PAYMENT_PRIVATE_KEY;
    delete process.env.PAYMENT_INTEGRITY_SECRET;

    const gateway = new PaymentSandboxGateway();
    const result = await gateway.createPayment(makeRequest());

    expect(result.status).toBe('ERROR');
    expect(result.message).toBe('Payment sandbox not configured');
    expect(mockedAxios.post).not.toHaveBeenCalled();
    expect(mockedAxios.get).not.toHaveBeenCalled();
  });

  it('tokenizes (JWE), creates a transaction and returns APPROVED', async () => {
    configure();
    mockedAxios.get.mockImplementation((url: string) => {
      if (url.endsWith('/tokens/keys/tokenization')) return Promise.resolve(keyResponse());
      if (url.includes('/merchants/')) return Promise.resolve(MERCHANT_RESPONSE);
      if (url.includes('/transactions/')) return Promise.resolve({ data: { data: { status: 'APPROVED' } } });
      return Promise.reject(new Error('unexpected get ' + url));
    });
    mockedAxios.post.mockImplementation((url: string) => {
      if (url.endsWith('/tokens/cards')) return Promise.resolve({ data: { data: { id: 'tok_1' } } });
      if (url.endsWith('/transactions')) return Promise.resolve({ data: { data: { id: 'txn_1', status: 'APPROVED' } } });
      return Promise.reject(new Error('unexpected post ' + url));
    });

    const gateway = new PaymentSandboxGateway();
    const result = await gateway.createPayment(makeRequest());

    expect(result.status).toBe('APPROVED');
    expect(result.paymentReference).toBe('txn_1');

    const keyCall = mockedAxios.get.mock.calls.find((c) => String(c[0]).endsWith('/tokens/keys/tokenization'));
    const cardsCall = mockedAxios.post.mock.calls.find((c) => String(c[0]).endsWith('/tokens/cards'));
    const merchantCall = mockedAxios.get.mock.calls.find((c) => String(c[0]).includes('/merchants/'));
    const txCall = mockedAxios.post.mock.calls.find((c) => String(c[0]).endsWith('/transactions'));
    expect(keyCall).toBeDefined();
    expect(cardsCall).toBeDefined();
    expect(merchantCall).toBeDefined();
    expect(txCall).toBeDefined();

    // JWE payload must be a 5-segment compact serialization
    const jwe = (cardsCall![1] as { payload: string }).payload;
    expect(jwe.split('.').length).toBe(5);

    const txBody = txCall![1] as Record<string, unknown>;
    expect(txBody.amount_in_cents).toBe(15000 * 100);
    expect(txBody.acceptance_token).toBe('acc_tok_1');

    const expectedSignature = buildIntegritySignature({
      reference: 'ref-1',
      amountInCents: 1500000,
      currency: 'COP',
      integritySecret: 'test_integrity_z',
    });
    expect(txBody.signature).toBe(expectedSignature);
    expect((txBody.payment_method as { token: string }).token).toBe('tok_1');
  });

  it('polls GET /transactions when the created transaction is PENDING', async () => {
    configure();
    mockedAxios.get.mockImplementation((url: string) => {
      if (url.endsWith('/tokens/keys/tokenization')) return Promise.resolve(keyResponse());
      if (url.includes('/merchants/')) return Promise.resolve(MERCHANT_RESPONSE);
      if (url.includes('/transactions/')) return Promise.resolve({ data: { data: { status: 'DECLINED' } } });
      return Promise.reject(new Error('unexpected get ' + url));
    });
    mockedAxios.post.mockImplementation((url: string) => {
      if (url.endsWith('/tokens/cards')) return Promise.resolve({ data: { data: { id: 'tok_1' } } });
      if (url.endsWith('/transactions')) return Promise.resolve({ data: { data: { id: 'txn_1', status: 'PENDING' } } });
      return Promise.reject(new Error('unexpected post ' + url));
    });

    const gateway = new PaymentSandboxGateway();
    const result = await gateway.createPayment(makeRequest());

    expect(result.status).toBe('DECLINED');
    const pollCall = mockedAxios.get.mock.calls.find((c) => String(c[0]).includes('/transactions/txn_1'));
    expect(pollCall).toBeDefined();
    expect(pollCall![1]).toEqual({ headers: { Authorization: 'Bearer pub_test_x' } });
  });

  it('returns ERROR when tokenization fails', async () => {
    configure();
    mockedAxios.get.mockImplementation((url: string) => {
      if (url.endsWith('/tokens/keys/tokenization')) return Promise.resolve(keyResponse());
      return Promise.reject(new Error('network down'));
    });
    mockedAxios.post.mockRejectedValue(new Error('network down'));

    const gateway = new PaymentSandboxGateway();
    const result = await gateway.createPayment(makeRequest());

    expect(result.status).toBe('ERROR');
    expect(result.message).toBe('network down');
  });
});
