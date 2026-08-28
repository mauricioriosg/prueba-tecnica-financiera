import React from 'react';
import { renderHook, act } from '@testing-library/react';
import {
  store,
  reset,
  setProduct,
  setCustomer,
  setDelivery,
  setPayment,
  setQuote,
  setResult,
  setStep,
  setLoading,
  setError,
  useCheckoutStore,
  CheckoutStoreProvider,
} from './checkout-store';
import { Product } from '../models/product';

const product: Product = { id: 'p1', name: 'Prod', description: 'd', price: 9, stock: 3 };

describe('checkout store reducers', () => {
  beforeEach(() => {
    act(() => {
      store.dispatch(reset());
    });
    localStorage.clear();
  });

  it('starts at product step with empty state', () => {
    const s = store.getState().checkout;
    expect(s.step).toBe('product');
    expect(s.product).toBeNull();
    expect(s.payment).toBeNull();
  });

  it('sets every slice of state', () => {
    act(() => {
      store.dispatch(setProduct(product));
      store.dispatch(setCustomer({ name: 'a', email: 'b', phone: 'c' }));
      store.dispatch(setDelivery({ address: 'd', city: 'e', phone: 'f' }));
      store.dispatch(
        setPayment({
          cardNumber: '1',
          cardHolderName: 'h',
          expirationMonth: '1',
          expirationYear: '2',
          cvv: '3',
        }),
      );
      store.dispatch(setQuote({ productId: 'p1', baseFee: 1, deliveryFee: 2, total: 3 }));
      store.dispatch(
        setResult({
          transactionId: 't',
          status: 'APPROVED',
          baseFee: 1,
          deliveryFee: 2,
          total: 3,
        }),
      );
      store.dispatch(setStep('summary'));
      store.dispatch(setLoading(true));
      store.dispatch(
        setError({ code: 'UNKNOWN', message: 'boom', statusCode: 500, isNetwork: false }),
      );
    });

    const s = store.getState().checkout;
    expect(s.product).toEqual(product);
    expect(s.customer?.name).toBe('a');
    expect(s.delivery?.city).toBe('e');
    expect(s.payment?.cardNumber).toBe('1');
    expect(s.quote?.total).toBe(3);
    expect(s.result?.transactionId).toBe('t');
    expect(s.step).toBe('summary');
    expect(s.loading).toBe(true);
    expect(s.error).not.toBeNull();
    expect(s.error?.message).toBe('boom');
    expect(s.error?.code).toBe('UNKNOWN');
  });

  it('reset clears everything back to the product step', () => {
    act(() => {
      store.dispatch(setProduct(product));
      store.dispatch(setStep('final'));
      store.dispatch(reset());
    });
    const s = store.getState().checkout;
    expect(s.product).toBeNull();
    expect(s.step).toBe('product');
  });

  it('persists non-sensitive state but never the payment', () => {
    act(() => {
      store.dispatch(setProduct(product));
      store.dispatch(
        setPayment({
          cardNumber: 'secret',
          cardHolderName: 'h',
          expirationMonth: '1',
          expirationYear: '2',
          cvv: '3',
        }),
      );
    });
    const raw = localStorage.getItem('pf-checkout-v1');
    expect(raw).not.toBeNull();
    const parsed = JSON.parse(raw as string);
    expect(parsed.product).toEqual(product);
    expect(parsed.payment).toBeUndefined();
  });
});

describe('useCheckoutStore hook', () => {
  beforeEach(() => {
    act(() => store.dispatch(reset()));
    localStorage.clear();
  });

  it('returns state and action dispatchers', () => {
    const { result } = renderHook(() => useCheckoutStore(), {
      wrapper: ({ children }) => <CheckoutStoreProvider>{children}</CheckoutStoreProvider>,
    });
    expect(result.current.step).toBe('product');
    expect(typeof result.current.setStep).toBe('function');

    act(() => result.current.setProduct(product));
    expect(store.getState().checkout.product).toEqual(product);
  });
});
