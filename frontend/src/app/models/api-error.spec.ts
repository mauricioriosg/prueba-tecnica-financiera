import { friendlyMessage, ApiError } from './api-error';

describe('friendlyMessage', () => {
  it('mapea PRODUCT_OUT_OF_STOCK a un mensaje en español', () => {
    const err: ApiError = {
      code: 'PRODUCT_OUT_OF_STOCK',
      message: 'Product without stock',
      statusCode: 409,
      isNetwork: false,
    };
    expect(friendlyMessage(err)).toBe('El producto se agotó y no podemos continuar con la compra.');
  });

  it('mapea NETWORK_ERROR a un mensaje en español (no al crudo "Failed to fetch")', () => {
    const err: ApiError = {
      code: 'NETWORK_ERROR',
      message: 'Failed to fetch',
      statusCode: 0,
      isNetwork: true,
    };
    expect(friendlyMessage(err)).toBe(
      'No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo.',
    );
  });

  it('cae al mensaje crudo para códigos desconocidos', () => {
    const err: ApiError = { code: 'WEIRD', message: 'Algo raro', statusCode: 500, isNetwork: false };
    expect(friendlyMessage(err)).toBe('Algo raro');
  });

  it('devuelve string vacío para null/undefined', () => {
    expect(friendlyMessage(null)).toBe('');
    expect(friendlyMessage(undefined)).toBe('');
  });
});
