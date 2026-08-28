import React, { useEffect } from 'react';
import { fetchProduct } from '../services/api';
import { ApiError, friendlyMessage } from '../models/api-error';
import { useCheckoutStore } from '../store/checkout-store';
import { Card } from '../components/ui/Card/Card';
import { Button } from '../components/ui/Button/Button';
import { Alert } from '../components/ui/Alert/Alert';
import { Spinner } from '../components/ui/Spinner/Spinner';

export function ProductPage() {
  const { product, setProduct, goToStep, loading, error, setError, setLoading } = useCheckoutStore();

  useEffect(() => {
    if (product || error) {
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchProduct('product-1')
      .then((p) => {
        if (cancelled) return;
        setProduct(p);
        setError(null);
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e as ApiError);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [product, error, setProduct, setError, setLoading]);

  if (error && !product) {
    return (
      <Card>
        <Alert variant="error">{friendlyMessage(error)}</Alert>
        <div className="mt-4">
          <Button onClick={() => setError(null)}>Reintentar</Button>
        </div>
      </Card>
    );
  }

  if (loading && !product) {
    return (
      <Card>
        <div className="row" style={{ justifyContent: 'center' }}>
          <Spinner />
          <span>Cargando producto...</span>
        </div>
      </Card>
    );
  }

  if (!product) {
    return (
      <Card>
        <p>Cargando producto...</p>
      </Card>
    );
  }

  const outOfStock = product.stock <= 0;

  return (
    <Card>
      <h1>{product.name}</h1>
      <p className="muted">{product.description}</p>
      <p className="price-lg">Precio: {product.price}</p>
      <p className="muted">Stock disponible: {product.stock}</p>
      {outOfStock ? (
        <div className="mt-4">
          <Alert variant="warning">No hay stock disponible en este momento.</Alert>
        </div>
      ) : null}
      <Button size="lg" fullWidth disabled={outOfStock} onClick={() => goToStep('checkout')}>
        {outOfStock ? 'Sin stock disponible' : 'Continuar al checkout'}
      </Button>
    </Card>
  );
}
