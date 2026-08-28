import { isLuhnValid, assertAuthoritativeTotal } from './rop.service';
import { Product } from '../../domain/entities/product.entity';
import { ConfigurableFeePolicy } from '../services/fee-policy.configurable';

describe('isLuhnValid', () => {
  it('accepts known valid test cards', () => {
    expect(isLuhnValid('4242424242424242')).toBe(true);
    expect(isLuhnValid('4111111111111111')).toBe(true);
  });

  it('rejects tampered or too-short cards', () => {
    expect(isLuhnValid('4242424242424241')).toBe(false);
    expect(isLuhnValid('123')).toBe(false);
  });
});

describe('assertAuthoritativeTotal', () => {
  it('derives the total solely from server price + fee policy', () => {
    const product = new Product({
      id: 'p',
      name: 'n',
      description: 'd',
      price: 10000,
      stock: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = assertAuthoritativeTotal(product, new ConfigurableFeePolicy());

    expect(result.baseFee).toBe(10000);
    expect(result.deliveryFee).toBe(5000);
    expect(result.total).toBe(15000);
  });
});
