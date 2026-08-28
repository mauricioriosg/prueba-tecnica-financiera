import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { FinalStatusPage } from './final-status-page';
import { store, reset, setResult } from '../store/checkout-store';
import { CheckoutStoreProvider } from '../store/checkout-store';

describe('FinalStatusPage', () => {
  beforeEach(() => {
    act(() => store.dispatch(reset()));
    localStorage.clear();
  });

  it('shows a message when there is no result', () => {
    render(
      <CheckoutStoreProvider>
        <FinalStatusPage />
      </CheckoutStoreProvider>,
    );
    expect(screen.getByText('No hay resultado de checkout.')).toBeInTheDocument();
  });

  it('renders the result and resets on click', () => {
    act(() =>
      store.dispatch(
        setResult({
          transactionId: 'tx',
          status: 'APPROVED',
          baseFee: 1,
          deliveryFee: 2,
          total: 3,
        }),
      ),
    );

    render(
      <CheckoutStoreProvider>
        <FinalStatusPage />
      </CheckoutStoreProvider>,
    );

    expect(screen.getByText('Estado: APPROVED')).toBeInTheDocument();
    expect(screen.getByText('Transacción: tx')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Volver al producto'));
    expect(store.getState().checkout.result).toBeNull();
    expect(store.getState().checkout.step).toBe('product');
  });

  it('offers to change the card when the payment is DECLINED', () => {
    act(() =>
      store.dispatch(
        setResult({
          transactionId: 'tx',
          status: 'DECLINED',
          baseFee: 1,
          deliveryFee: 2,
          total: 3,
        }),
      ),
    );

    render(
      <CheckoutStoreProvider>
        <FinalStatusPage />
      </CheckoutStoreProvider>,
    );

    expect(screen.getByText('Estado: DECLINED')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Cambiar tarjeta'));
    expect(store.getState().checkout.step).toBe('checkout');
  });
});
