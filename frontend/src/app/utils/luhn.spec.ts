import { isLuhnValid } from './luhn';

describe('isLuhnValid', () => {
  it('acepta números de tarjeta válidos (Luhn)', () => {
    expect(isLuhnValid('4242 4242 4242 4242')).toBe(true);
    expect(isLuhnValid('4111111111111111')).toBe(true);
    expect(isLuhnValid('5555555555554444')).toBe(true);
  });

  it('rechaza números con dígito de control inválido', () => {
    expect(isLuhnValid('1234 5678 9012 3456')).toBe(false);
    expect(isLuhnValid('4242424242424241')).toBe(false);
  });

  it('rechaza entradas sin dígitos', () => {
    expect(isLuhnValid('')).toBe(false);
    expect(isLuhnValid('abcd')).toBe(false);
  });
});
