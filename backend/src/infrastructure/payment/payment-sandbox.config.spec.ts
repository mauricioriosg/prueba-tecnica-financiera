import { getPaymentSandboxConfig, isSandboxConfigured } from './payment-sandbox.config';

describe('payment-sandbox.config', () => {
  const ORIGINAL_ENV = process.env;

  afterEach(() => {
    process.env = ORIGINAL_ENV;
  });

  it('returns empty/undefined fields by default', () => {
    process.env = { ...ORIGINAL_ENV };
    delete process.env.PAYMENT_API_URL;
    delete process.env.PAYMENT_PUBLIC_KEY;
    delete process.env.PAYMENT_PRIVATE_KEY;
    delete process.env.PAYMENT_INTEGRITY_SECRET;
    delete process.env.PAYMENT_ACCEPTANCE_TOKEN;

    const config = getPaymentSandboxConfig();
    expect(config.baseUrl).toBe('');
    expect(config.publicKey).toBe('');
    expect(config.privateKey).toBe('');
    expect(config.integritySecret).toBe('');
    expect(config.acceptanceToken).toBeUndefined();
  });

  it('reads values from env including optional acceptance token', () => {
    process.env = {
      ...ORIGINAL_ENV,
      PAYMENT_API_URL: 'https://sandbox/v1',
      PAYMENT_PUBLIC_KEY: 'pub',
      PAYMENT_PRIVATE_KEY: 'prv',
      PAYMENT_INTEGRITY_SECRET: 'sec',
      PAYMENT_ACCEPTANCE_TOKEN: 'acc',
    };

    const config = getPaymentSandboxConfig();
    expect(config.baseUrl).toBe('https://sandbox/v1');
    expect(config.acceptanceToken).toBe('acc');
  });

  it('isSandboxConfigured is true only when all required fields are present', () => {
    process.env = {
      ...ORIGINAL_ENV,
      PAYMENT_API_URL: 'https://sandbox/v1',
      PAYMENT_PUBLIC_KEY: 'pub',
      PAYMENT_PRIVATE_KEY: 'prv',
      PAYMENT_INTEGRITY_SECRET: 'sec',
    };
    expect(isSandboxConfigured()).toBe(true);

    delete process.env.PAYMENT_PRIVATE_KEY;
    expect(isSandboxConfigured()).toBe(false);
  });
});
