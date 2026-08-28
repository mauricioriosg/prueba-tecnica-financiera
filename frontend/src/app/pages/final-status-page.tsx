import React from 'react';
import { useCheckoutStore } from '../store/checkout-store';
import { Card } from '../components/ui/Card/Card';
import { Button } from '../components/ui/Button/Button';
import { Alert } from '../components/ui/Alert/Alert';

const STATUS_META: Record<string, { variant: 'success' | 'error' | 'warning' | 'info'; title: string }> = {
  APPROVED: { variant: 'success', title: '¡Pago aprobado!' },
  DECLINED: { variant: 'warning', title: 'Pago rechazado' },
  ERROR: { variant: 'error', title: 'No pudimos completar el pago' },
  PENDING: { variant: 'info', title: 'Pago en proceso' },
};

export function FinalStatusPage() {
  const { result, reset, goToStep } = useCheckoutStore();

  if (!result) {
    return (
      <Card>
        <Alert variant="error">No hay resultado de checkout.</Alert>
      </Card>
    );
  }

  const meta = STATUS_META[result.status] ?? STATUS_META.PENDING;

  return (
    <Card>
      <h2>Resultado final</h2>
      <Alert variant={meta.variant}>
        <strong>{meta.title}</strong>
      </Alert>
      <div className="comprobante mt-3">
        <p>Estado: {result.status}</p>
        <p>Transacción: {result.transactionId}</p>
        <p>Base fee: {result.baseFee}</p>
        <p>Delivery fee: {result.deliveryFee}</p>
        <p className="comprobante__total">Total: {result.total}</p>
        {result.paymentReference && <p>Referencia: {result.paymentReference}</p>}
      </div>
      <div className="mt-4 stack">
        {result.status === 'DECLINED' || result.status === 'ERROR' ? (
          <Button size="lg" fullWidth variant="secondary" onClick={() => goToStep('checkout')}>
            Cambiar tarjeta
          </Button>
        ) : null}
        <Button size="lg" fullWidth onClick={reset}>
          Volver al producto
        </Button>
      </div>
    </Card>
  );
}
