import { deliverySchema, cardSchema } from './checkout.schema';

describe('deliverySchema', () => {
  const valid = {
    address: 'Calle 123',
    city: 'Bogotá',
    phone: '3001234567',
    customerPhone: '3007654321',
  };

  it('pasa con datos válidos', () => {
    expect(deliverySchema.safeParse(valid).success).toBe(true);
  });

  it('falla si falta la dirección o la ciudad', () => {
    expect(deliverySchema.safeParse({ ...valid, address: '  ' }).success).toBe(false);
    expect(deliverySchema.safeParse({ ...valid, city: '' }).success).toBe(false);
  });

  it('falla si el teléfono es muy corto', () => {
    expect(deliverySchema.safeParse({ ...valid, phone: '123' }).success).toBe(false);
  });
});

describe('cardSchema', () => {
  const valid = {
    cardNumber: '4242 4242 4242 4242',
    cardHolderName: 'Juan Perez',
    expirationMonth: '12',
    expirationYear: '30',
    cvv: '123',
  };

  it('pasa con una tarjeta válida', () => {
    expect(cardSchema.safeParse(valid).success).toBe(true);
  });

  it('falla con Luhn inválido', () => {
    const res = cardSchema.safeParse({ ...valid, cardNumber: '1234 5678 9012 3456' });
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.issues[0].message).toMatch(/tarjeta no es válida/i);
    }
  });

  it('falla con mes o CVV con formato incorrecto', () => {
    expect(cardSchema.safeParse({ ...valid, expirationMonth: '13' }).success).toBe(false);
    expect(cardSchema.safeParse({ ...valid, cvv: '1' }).success).toBe(false);
    expect(cardSchema.safeParse({ ...valid, cardHolderName: '' }).success).toBe(false);
  });
});
