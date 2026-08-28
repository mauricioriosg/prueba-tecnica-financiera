import React, { useEffect, useState } from 'react';
import { processCheckout, fetchQuote } from '../services/api';
import { ApiError, friendlyMessage } from '../models/api-error';
import { useCheckoutStore } from '../store/checkout-store';
import { Backdrop } from '../components/Backdrop';
import { Card } from '../components/ui/Card/Card';
import { Button } from '../components/ui/Button/Button';
import { Alert } from '../components/ui/Alert/Alert';
import { formatCurrency } from '../utils/format';

export function SummaryPage() {
  const {
    product,
    customer,
    delivery,
    payment,
    result,
    quote,
    setResult,
    setQuote,
    goToStep,
    setError,
    reset,
    error,
  } = useCheckoutStore();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (product && !quote && !error) {
      fetchQuote(product.id).then(setQuote).catch((e: ApiError) => setError(e));
    }
  }, [product, quote, error, setQuote, setError]);

  if (!product || !customer || !delivery || !payment) {
    return (
      <Card>
        <p>Faltan datos para el resumen.</p>
        <div className="mt-4 stack">
          <Button size="lg" fullWidth variant="secondary" onClick={() => goToStep('checkout')}>
            Volver al checkout
          </Button>
          <Button size="lg" fullWidth onClick={reset}>
            Volver al producto
          </Button>
        </div>
      </Card>
    );
  }

  const baseFee = quote?.baseFee ?? result?.baseFee ?? '—';
  const deliveryFee = quote?.deliveryFee ?? result?.deliveryFee ?? '—';
  const total = quote?.total ?? result?.total ?? '—';

  const confirm = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const confirmed = await processCheckout({
        productId: product.id,
        customer,
        delivery,
        payment,
      });
      setResult(confirmed);
      goToStep('final');
    } catch (e) {
      setError(e as ApiError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Backdrop>
      <h2>Summary</h2>
      <p className="eyebrow">Comprobante de pago</p>
      <div className="comprobante">
        <p>Producto: {product.name}</p>
        <p>Product amount: {formatCurrency(product.price)}</p>
        <p>Base fee: {baseFee}</p>
        <p>Delivery fee: {deliveryFee}</p>
        <p className="comprobante__total">Total: {total}</p>
      </div>

      {error && (
        <div className="mt-3">
          <Alert variant="error">{friendlyMessage(error)}</Alert>
          {error.code === 'PRODUCT_OUT_OF_STOCK' && (
            <div className="mt-4">
              <Button size="lg" fullWidth variant="secondary" onClick={reset}>
                Volver a ver el producto
              </Button>
            </div>
          )}
        </div>
      )}

      <div className="mt-4">
        <Button size="lg" fullWidth loading={submitting} onClick={confirm}>
          Confirmar compra
        </Button>
      </div>
    </Backdrop>
  );
}
