import { validateCheckoutForm } from './checkout-validation';

describe('validateCheckoutForm', () => {
  it('should return no errors for valid data', () => {
    const errors = validateCheckoutForm({
      address: 'Calle 123',
      city: 'Santiago',
      phone: '123456789',
      customerPhone: '987654321',
    });

    expect(errors).toEqual({});
  });

  it('should require address, city, phone and customer phone', () => {
    const errors = validateCheckoutForm({
      address: '   ',
      city: '',
      phone: ' ',
      customerPhone: ' ',
    });

    expect(errors.address).toBeDefined();
    expect(errors.city).toBeDefined();
    expect(errors.phone).toBeDefined();
    expect(errors.customerPhone).toBeDefined();
  });
});
