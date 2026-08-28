import 'reflect-metadata';
import { validate } from 'class-validator';
import { QuoteCheckoutRequest } from './quote-checkout.request';

describe('QuoteCheckoutRequest DTO', () => {
  it('passes validation with a non-empty productId', async () => {
    const request = new QuoteCheckoutRequest();
    request.productId = 'product-1';
    const errors = await validate(request);
    expect(errors).toHaveLength(0);
  });

  it('fails validation when productId is empty', async () => {
    const request = new QuoteCheckoutRequest();
    request.productId = '';
    const errors = await validate(request);
    expect(errors.length).toBeGreaterThan(0);
  });
});
