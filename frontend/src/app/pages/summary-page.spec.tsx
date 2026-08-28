import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { SummaryPage } from './summary-page';
import {
  store,
  reset,
  setStep,
  setProduct,
  setCustomer,
  setDelivery,
  setPayment,
} from '../store/checkout-store';
import { CheckoutStoreProvider } from '../store/checkout-store';
import * as api from '../services/api';

jest.mock('../services/api');
const mockedApi = api as jest.Mocked<typeof api>;

function seed() {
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
  });
}

describe('SummaryPage', () => {
  beforeEach(() => {
    act(() => store.dispatch(reset()));
    localStorage.clear();
    jest.clearAllMocks();
  });

  it('shows a missing-data message when the flow is incomplete', () => {
    render(
      <CheckoutStoreProvider>
        <SummaryPage />
      </CheckoutStoreProvider>,
    );
    expect(screen.getByText('Faltan datos para el resumen.')).toBeInTheDocument();
  });

  it('lets the user go back to checkout when data is missing (no dead-end)', () => {
    act(() => store.dispatch(setStep('summary')));

    render(
      <CheckoutStoreProvider>
        <SummaryPage />
      </CheckoutStoreProvider>,
    );
    expect(screen.getByText('Faltan datos para el resumen.')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Volver al checkout'));
    expect(store.getState().checkout.step).toBe('checkout');
  });

  it('fetches the quote and confirms the purchase', async () => {
    seed();
    mockedApi.fetchQuote.mockResolvedValue({
      productId: 'product-1',
      baseFee: 10,
      deliveryFee: 5,
      total: 115,
    } as any);
    mockedApi.processCheckout.mockResolvedValue({
      transactionId: 'tx',
      status: 'APPROVED',
      baseFee: 10,
      deliveryFee: 5,
      total: 115,
    } as any);

    render(
      <CheckoutStoreProvider>
        <SummaryPage />
      </CheckoutStoreProvider>,
    );

    await waitFor(() => expect(screen.getByText('Total: 115')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Confirmar compra'));

    await waitFor(() => expect(store.getState().checkout.step).toBe('final'));
    expect(store.getState().checkout.result?.transactionId).toBe('tx');
  });

  it('handles a quote fetch failure without crashing', async () => {
    seed();
    mockedApi.fetchQuote.mockRejectedValue({
      code: 'NETWORK_ERROR',
      message: 'No se pudo conectar',
      statusCode: 0,
      isNetwork: true,
    } as any);

    render(
      <CheckoutStoreProvider>
        <SummaryPage />
      </CheckoutStoreProvider>,
    );

    await waitFor(() => expect(mockedApi.fetchQuote).toHaveBeenCalled());
    expect(screen.getByText('Summary')).toBeInTheDocument();
  });

  it('offers to return to the product when it is out of stock', async () => {
    seed();
    mockedApi.fetchQuote.mockResolvedValue({
      productId: 'product-1',
      baseFee: 10,
      deliveryFee: 5,
      total: 115,
    } as any);
    mockedApi.processCheckout.mockRejectedValue({
      code: 'PRODUCT_OUT_OF_STOCK',
      message: 'El producto se agotó y no podemos continuar con la compra.',
      statusCode: 409,
      isNetwork: false,
    } as any);

    render(
      <CheckoutStoreProvider>
        <SummaryPage />
      </CheckoutStoreProvider>,
    );

    await waitFor(() => expect(screen.getByText('Total: 115')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Confirmar compra'));

    await waitFor(() =>
      expect(
        screen.getByText('El producto se agotó y no podemos continuar con la compra.'),
      ).toBeInTheDocument(),
    );
    expect(screen.getByText('Volver a ver el producto')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Volver a ver el producto'));
    expect(store.getState().checkout.step).toBe('product');
    expect(store.getState().checkout.product).toBeNull();
  });
});
