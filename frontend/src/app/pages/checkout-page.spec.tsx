import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { CheckoutPage } from './checkout-page';
import { store, reset, setPayment } from '../store/checkout-store';
import { CheckoutStoreProvider } from '../store/checkout-store';

describe('CheckoutPage', () => {
  beforeEach(() => {
    act(() => store.dispatch(reset()));
    localStorage.clear();
  });

  it('opens the modal, validates the card and enables the summary button', () => {
    render(
      <CheckoutStoreProvider>
        <CheckoutPage />
      </CheckoutStoreProvider>,
    );

    const summaryBtn = screen.getByRole('button', { name: 'Ir al resumen' }) as HTMLButtonElement;
    expect(summaryBtn.disabled).toBe(true);

    fireEvent.click(screen.getByText('Pay with credit card'));
    expect(screen.getByText('Datos de la tarjeta')).toBeInTheDocument();

    // Incomplete card data must be rejected.
    fireEvent.click(screen.getByText('Pagar'));
    expect(screen.getByText('La tarjeta no es válida', { exact: false })).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('Número de tarjeta'), {
      target: { value: '4111 1111 1111 1111' },
    });
    fireEvent.change(screen.getByPlaceholderText('Titular'), { target: { value: 'Juan' } });
    fireEvent.change(screen.getByPlaceholderText('Mes (MM)'), { target: { value: '12' } });
    fireEvent.change(screen.getByPlaceholderText('Año (YY)'), { target: { value: '30' } });
    fireEvent.change(screen.getByPlaceholderText('CVV'), { target: { value: '123' } });

    fireEvent.click(screen.getByText('Pagar'));

    expect(store.getState().checkout.payment?.cardNumber).toBe('4111111111111111');
    expect(screen.queryByText('Datos de la tarjeta')).not.toBeInTheDocument();
    expect(
      (screen.getByRole('button', { name: 'Ir al resumen' }) as HTMLButtonElement).disabled,
    ).toBe(false);
  });

  it('shows validation errors when moving to the summary without the form fields', () => {
    act(() =>
      store.dispatch(
        setPayment({
          cardNumber: '4111111111111111',
          cardHolderName: 'J',
          expirationMonth: '12',
          expirationYear: '30',
          cvv: '123',
        }),
      ),
    );

    render(
      <CheckoutStoreProvider>
        <CheckoutPage />
      </CheckoutStoreProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Ir al resumen' }));

    expect(screen.getByText('La dirección es obligatoria')).toBeInTheDocument();
    expect(screen.getByText('La ciudad es obligatoria')).toBeInTheDocument();
    expect(screen.getByText('Ingresá un teléfono válido')).toBeInTheDocument();
    expect(screen.getByText('Ingresá un teléfono de contacto válido')).toBeInTheDocument();
    // Validation failed, so the flow must NOT advance to the summary.
    expect(store.getState().checkout.step).not.toBe('summary');
  });

  it('advances to the summary when the form is valid', () => {
    act(() =>
      store.dispatch(
        setPayment({
          cardNumber: '4111111111111111',
          cardHolderName: 'J',
          expirationMonth: '12',
          expirationYear: '30',
          cvv: '123',
        }),
      ),
    );

    render(
      <CheckoutStoreProvider>
        <CheckoutPage />
      </CheckoutStoreProvider>,
    );

    fireEvent.change(screen.getByPlaceholderText('Dirección'), {
      target: { value: 'Calle 1' },
    });
    fireEvent.change(screen.getByPlaceholderText('Ciudad'), { target: { value: 'Bogotá' } });
    fireEvent.change(screen.getByPlaceholderText('Teléfono de contacto (cliente)'), {
      target: { value: '3001234567' },
    });
    fireEvent.change(screen.getByPlaceholderText('Teléfono de entrega'), {
      target: { value: '3007654321' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Ir al resumen' }));

    expect(store.getState().checkout.step).toBe('summary');
    expect(store.getState().checkout.customer?.name).toBe('Usuario Demo');
    expect(store.getState().checkout.delivery?.address).toBe('Calle 1');
  });
});
