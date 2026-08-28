import { fetchProduct, processCheckout, fetchQuote } from './api';
import type { ApiError } from '../models/api-error';

interface MockResponseInit {
  ok?: boolean;
  status?: number;
  statusText?: string;
  body?: unknown;
}

function mockResponse({ ok = true, status = 200, statusText = 'OK', body = {} }: MockResponseInit): Response {
  return {
    ok,
    status,
    statusText,
    json: async () => body,
  } as Response;
}

let fetchMock: jest.Mock;

beforeEach(() => {
  fetchMock = jest.fn();
  (global as unknown as { fetch: jest.Mock }).fetch = fetchMock;
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('api service', () => {
  it('fetchProduct returns the product on ok', async () => {
    const product = { id: 'product-1', name: 'P', description: 'd', price: 10, stock: 5 };
    fetchMock.mockResolvedValue(mockResponse({ body: product }));
    const result = await fetchProduct('product-1');
    expect(result).toEqual(product);
    expect(fetchMock).toHaveBeenCalledWith('/api/products/product-1', undefined);
  });

  it('fetchProduct throws an ApiError parsed from the backend body', async () => {
    fetchMock.mockResolvedValue(
      mockResponse({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        body: { code: 'PRODUCT_NOT_FOUND', message: 'Product not found' },
      }),
    );
    try {
      await fetchProduct('x');
      throw new Error('should have thrown');
    } catch (err) {
      const apiErr = err as ApiError;
      expect(apiErr.code).toBe('PRODUCT_NOT_FOUND');
      expect(apiErr.message).toBe('Product not found');
      expect(apiErr.statusCode).toBe(404);
      expect(apiErr.isNetwork).toBe(false);
    }
  });

  it('processCheckout posts the request and returns the result', async () => {
    const result = {
      transactionId: 't1',
      status: 'APPROVED' as const,
      baseFee: 1,
      deliveryFee: 2,
      total: 3,
    };
    fetchMock.mockResolvedValue(mockResponse({ body: result }));
    const req = {
      productId: 'p',
      customer: { name: 'a', email: 'b', phone: 'c' },
      delivery: { address: 'd', city: 'e', phone: 'f' },
      payment: {
        cardNumber: '1',
        cardHolderName: 'h',
        expirationMonth: '1',
        expirationYear: '2',
        cvv: '3',
      },
    };
    const out = await processCheckout(req as never);
    expect(out).toEqual(result);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/checkout',
      expect.objectContaining({ method: 'POST', body: JSON.stringify(req) }),
    );
  });

  it('processCheckout throws an ApiError for a 422 CARD_LUHN_INVALID', async () => {
    fetchMock.mockResolvedValue(
      mockResponse({
        ok: false,
        status: 422,
        statusText: 'Unprocessable Entity',
        body: { code: 'CARD_LUHN_INVALID', message: 'Invalid card number' },
      }),
    );
    try {
      await processCheckout({} as never);
      throw new Error('should have thrown');
    } catch (err) {
      expect((err as ApiError).code).toBe('CARD_LUHN_INVALID');
      expect((err as ApiError).statusCode).toBe(422);
    }
  });

  it('fetchQuote throws a network ApiError when fetch rejects', async () => {
    fetchMock.mockRejectedValue(new Error('network down'));
    try {
      await fetchQuote('p');
      throw new Error('should have thrown');
    } catch (err) {
      const apiErr = err as ApiError;
      expect(apiErr.isNetwork).toBe(true);
      expect(apiErr.code).toBe('NETWORK_ERROR');
    }
  });
});
