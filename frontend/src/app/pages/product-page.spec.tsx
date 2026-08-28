import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { ProductPage } from './product-page';
import { store, reset, setProduct } from '../store/checkout-store';
import { CheckoutStoreProvider } from '../store/checkout-store';
import type { ApiError } from '../models/api-error';
import * as api from '../services/api';

jest.mock('../services/api');
const mockedApi = api as jest.Mocked<typeof api>;

describe('ProductPage', () => {
  beforeEach(() => {
    act(() => store.dispatch(reset()));
    localStorage.clear();
    jest.clearAllMocks();
  });

  it('shows loading, then the product, and navigates to checkout', async () => {
    const product = {
      id: 'product-1',
      name: 'Camiseta',
      description: 'desc',
      price: 100,
      stock: 5,
    };
    mockedApi.fetchProduct.mockResolvedValue(product as any);

    render(
      <CheckoutStoreProvider>
        <ProductPage />
      </CheckoutStoreProvider>,
    );

    expect(screen.getByText('Cargando producto...')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText('Camiseta')).toBeInTheDocument());
    expect(screen.getByText('Precio: 100')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Continuar al checkout'));
    expect(store.getState().checkout.step).toBe('checkout');
  });

  it('does not refetch when a product is already present', () => {
    act(() =>
      store.dispatch(
        setProduct({ id: 'product-1', name: 'X', description: 'd', price: 1, stock: 1 }),
      ),
    );
    render(
      <CheckoutStoreProvider>
        <ProductPage />
      </CheckoutStoreProvider>,
    );
    expect(mockedApi.fetchProduct).not.toHaveBeenCalled();
  });

  it('blocks checkout and shows a stock warning when the product is out of stock', () => {
    act(() =>
      store.dispatch(
        setProduct({ id: 'product-1', name: 'X', description: 'd', price: 1, stock: 0 }),
      ),
    );

    render(
      <CheckoutStoreProvider>
        <ProductPage />
      </CheckoutStoreProvider>,
    );

    expect(screen.getByText('No hay stock disponible en este momento.')).toBeInTheDocument();
    const button = screen.getByRole('button', { name: 'Sin stock disponible' });
    expect(button).toBeDisabled();

    fireEvent.click(button);
    expect(store.getState().checkout.step).toBe('product');
  });

  it('shows an error alert (not a console log) when the fetch fails', async () => {
    mockedApi.fetchProduct.mockRejectedValue({
      code: 'NETWORK_ERROR',
      message: 'No se pudo conectar',
      statusCode: 0,
      isNetwork: true,
    } as ApiError);

    render(
      <CheckoutStoreProvider>
        <ProductPage />
      </CheckoutStoreProvider>,
    );

    const alert = await screen.findByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(screen.getByText('Reintentar')).toBeInTheDocument();

    // Retrying clears the error and lets the page fetch again.
    mockedApi.fetchProduct.mockResolvedValue({
      id: 'product-1',
      name: 'Camiseta',
      description: 'desc',
      price: 100,
      stock: 5,
    } as never);
    fireEvent.click(screen.getByText('Reintentar'));
    await waitFor(() => expect(screen.getByText('Camiseta')).toBeInTheDocument());
  });
});
