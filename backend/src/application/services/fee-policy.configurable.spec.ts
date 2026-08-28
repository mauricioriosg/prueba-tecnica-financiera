import { ConfigurableFeePolicy } from './fee-policy.configurable';

describe('ConfigurableFeePolicy', () => {
  const ORIGINAL_ENV = process.env;

  afterEach(() => {
    process.env = ORIGINAL_ENV;
  });

  it('should replicate current fee numbers by default (price=10000 -> baseFee=10000, deliveryFee=5000)', () => {
    const policy = new ConfigurableFeePolicy();

    const result = policy.calculate({ price: 10000, quantity: 1 });

    expect(result.baseFee).toBe(10000);
    expect(result.deliveryFee).toBe(5000);
  });

  it('should honor env overrides (BASE_FEE_RATE=0.1, DELIVERY_FEE_FLAT=0 -> baseFee=1000, deliveryFee=0)', () => {
    process.env = {
      ...ORIGINAL_ENV,
      BASE_FEE_RATE: '0.1',
      DELIVERY_FEE_FLAT: '0',
    };

    const policy = new ConfigurableFeePolicy();

    const result = policy.calculate({ price: 10000, quantity: 1 });

    expect(result.baseFee).toBe(1000);
    expect(result.deliveryFee).toBe(0);
  });

  it('should fall back to defaults when env values are not numeric', () => {
    process.env = {
      ...ORIGINAL_ENV,
      BASE_FEE_RATE: 'not-a-number',
      DELIVERY_FEE_FLAT: '',
    };

    const policy = new ConfigurableFeePolicy();

    const result = policy.calculate({ price: 10000, quantity: 1 });

    expect(result.baseFee).toBe(10000);
    expect(result.deliveryFee).toBe(5000);
  });
});
