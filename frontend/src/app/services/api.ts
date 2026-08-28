import { apiErrorFromNetwork, apiErrorFromResponse } from '../models/api-error';
import { CheckoutRequest, CheckoutResult, Quote } from '../models/checkout';
import { Product } from '../models/product';

const API_BASE = '/api';

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, init);
  } catch (error) {
    // fetch only rejects on network failure (server unreachable, CORS, offline).
    throw apiErrorFromNetwork(error);
  }

  if (!response.ok) {
    throw await apiErrorFromResponse(response);
  }

  return (await response.json()) as T;
}

export function fetchProduct(productId: string): Promise<Product> {
  return apiRequest<Product>(`/products/${productId}`);
}

export function processCheckout(payload: CheckoutRequest): Promise<CheckoutResult> {
  return apiRequest<CheckoutResult>('/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function fetchQuote(productId: string): Promise<Quote> {
  return apiRequest<Quote>('/checkout/quote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId }),
  });
}
