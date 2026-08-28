import { validateProcessCheckoutRequest } from './process-checkout.validator';
import { ApplicationError } from '../errors/application.error';

const validRequest = () => ({
  productId: 'product-1',
  customer: { name: 'Juan', email: 'juan@test.com', phone: '123456789' },
  delivery: { address: 'Calle 123', city: 'Santiago', phone: '123456789' },
  payment: {
    cardNumber: '4111111111111111',
    cardHolderName: 'Juan Test',
    expirationMonth: '12',
    expirationYear: '30',
    cvv: '123',
  },
});

describe('validateProcessCheckoutRequest', () => {
  it('passes for a fully populated request', () => {
    expect(() => validateProcessCheckoutRequest(validRequest() as any)).not.toThrow();
  });

  const requiredFields: Array<[string, () => any]> = [
    ['productId', () => { const r = validRequest(); (r as any).productId = ''; return r; }],
    ['customer.name', () => { const r = validRequest(); r.customer.name = '  '; return r; }],
    ['customer.email', () => { const r = validRequest(); r.customer.email = ''; return r; }],
    ['customer.phone', () => { const r = validRequest(); r.customer.phone = null as any; return r; }],
    ['delivery.address', () => { const r = validRequest(); r.delivery.address = ''; return r; }],
    ['delivery.city', () => { const r = validRequest(); r.delivery.city = ''; return r; }],
    ['delivery.phone', () => { const r = validRequest(); r.delivery.phone = ''; return r; }],
    ['payment.cardNumber', () => { const r = validRequest(); r.payment.cardNumber = ''; return r; }],
    ['payment.cardHolderName', () => { const r = validRequest(); r.payment.cardHolderName = ''; return r; }],
    ['payment.expirationMonth', () => { const r = validRequest(); r.payment.expirationMonth = ''; return r; }],
    ['payment.expirationYear', () => { const r = validRequest(); r.payment.expirationYear = null as any; return r; }],
    ['payment.cvv', () => { const r = validRequest(); r.payment.cvv = ''; return r; }],
  ];

  it.each(requiredFields)('throws VALIDATION_ERROR when %s is missing', (_field, build) => {
    expect(() => validateProcessCheckoutRequest(build() as any)).toThrow(ApplicationError);
    expect(() => validateProcessCheckoutRequest(build() as any)).toThrow('required');
  });

  it('throws when nested objects are undefined', () => {
    const r = validRequest() as any;
    r.customer = undefined;
    expect(() => validateProcessCheckoutRequest(r)).toThrow('customer.name is required');

    const r2 = validRequest() as any;
    r2.delivery = undefined;
    expect(() => validateProcessCheckoutRequest(r2)).toThrow('delivery.address is required');

    const r3 = validRequest() as any;
    r3.payment = undefined;
    expect(() => validateProcessCheckoutRequest(r3)).toThrow('payment.cardNumber is required');
  });
});
