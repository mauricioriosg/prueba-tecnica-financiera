import 'reflect-metadata';
import { validate } from 'class-validator';
import {
  ProcessCheckoutRequest,
  CheckoutCustomerInput,
  CheckoutDeliveryInput,
  CheckoutPaymentInput,
} from './process-checkout.request';

describe('ProcessCheckoutRequest DTO', () => {
  const buildValid = () => {
    const customer = new CheckoutCustomerInput();
    customer.name = 'Juan';
    customer.email = 'juan@test.com';
    customer.phone = '123456789';
    const delivery = new CheckoutDeliveryInput();
    delivery.address = 'Calle 123';
    delivery.city = 'Santiago';
    delivery.phone = '123456789';
    const payment = new CheckoutPaymentInput();
    payment.cardNumber = '4111111111111111';
    payment.cardHolderName = 'Juan Test';
    payment.expirationMonth = '12';
    payment.expirationYear = '30';
    payment.cvv = '123';
    const request = new ProcessCheckoutRequest();
    request.productId = 'product-1';
    request.customer = customer;
    request.delivery = delivery;
    request.payment = payment;
    return request;
  };

  it('passes validation for a valid request', async () => {
    const errors = await validate(buildValid());
    expect(errors).toHaveLength(0);
  });

  it('fails validation when customer email is invalid', async () => {
    const request = buildValid();
    request.customer.email = 'not-an-email';
    const errors = await validate(request);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('fails validation when a required string is empty', async () => {
    const request = buildValid();
    request.customer.name = '';
    const errors = await validate(request);
    expect(errors.length).toBeGreaterThan(0);
  });
});
