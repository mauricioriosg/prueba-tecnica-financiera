import React from 'react';
import { render, screen, act, waitFor } from '@testing-library/react';
import { App } from './app';
import {
  store,
  reset,
  setStep,
  setProduct,
  setCustomer,
  setDelivery,
  setPayment,
  setResult,
} from './store/checkout-store';

function seedFlow() {
  act(() => {
    store.dispatch(
      setProduct({ id: 'product-1', name: 'Prod', description: 'd', price: 100, stock: 5 }),
    );
    store.dispatch(setCustomer({ name: 'Juan', email: 'j@t.com', phone: '123' }));
    store.dispatch(setDelivery({ address: 'a', city: 'c', phone: '9' }));
    store.dispatch(
      setPayment({
        cardNumber: '4111111111111111',
        cardHolderName: 'J',
        expirationMonth: '12',
        expirationYear: '30',
        cvv: '123',
      }),
    );
    store.dispatch(
      setResult({
        transactionId: 'tx',
        status: 'APPROVED',
        baseFee: 1,
        deliveryFee: 2,
        total: 3,
      }),
    );
  });
}

describe('App router', () => {
  beforeEach(() => {
    act(() => store.dispatch(reset()));
    localStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  it('renders the product page by default', () => {
    render(<App />);
    expect(screen.getByText('Cargando producto...')).toBeInTheDocument();
  });

  it('renders the checkout page when step is checkout', () => {
    act(() => {
      store.dispatch(setProduct({ id: 'product-1', name: 'Prod', description: 'd', price: 100, stock: 5 }));
      store.dispatch(setStep('checkout'));
    });
    window.history.replaceState({}, '', '/checkout');
    render(<App />);
    expect(screen.getByText('Checkout')).toBeInTheDocument();
  });

  it('renders the summary page when step is summary', () => {
    seedFlow();
    act(() => store.dispatch(setStep('summary')));
    window.history.replaceState({}, '', '/summary');
    render(<App />);
    expect(screen.getByText('Summary')).toBeInTheDocument();
  });

  it('renders the final status page when step is final', () => {
    seedFlow();
    act(() => store.dispatch(setStep('final')));
    window.history.replaceState({}, '', '/final');
    render(<App />);
    expect(screen.getByText('Resultado final')).toBeInTheDocument();
  });

  it('redirects invalid summary route to checkout when summary data is missing', async () => {
    act(() => {
      store.dispatch(setProduct({ id: 'product-1', name: 'Prod', description: 'd', price: 100, stock: 5 }));
    });
    window.history.replaceState({}, '', '/summary');

    render(<App />);

    await waitFor(() => expect(screen.getByText('Checkout')).toBeInTheDocument());
    expect(window.location.pathname).toBe('/checkout');
  });
});
