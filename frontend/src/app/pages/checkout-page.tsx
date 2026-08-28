import React, { useState } from 'react';
import { validateCheckoutForm, validateCardForm } from '../services/checkout-validation';
import { cardSchema, deliverySchema } from '../models/checkout.schema';
import { useCheckoutStore } from '../store/checkout-store';
import { Modal } from '../components/Modal';
import { CardLogos } from '../components/CardLogos';
import { Card } from '../components/ui/Card/Card';
import { Button } from '../components/ui/Button/Button';
import { TextField } from '../components/ui/TextField/TextField';
import { CheckoutFormErrors, CardFormErrors } from '../models/validation';

type CardField = keyof CardFormErrors;

// Valida UN campo contra su schema y devuelve el mensaje de error o undefined.
const deliveryFieldError = (field: keyof CheckoutFormErrors, value: string): string | undefined => {
  const result = deliverySchema.shape[field].safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
};

const cardFieldError = (field: CardField, value: string): string | undefined => {
  const result = cardSchema.shape[field].safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
};

export function CheckoutPage() {
  const { payment, setCustomer, setDelivery, setPayment, goToStep } = useCheckoutStore();
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryErrors, setDeliveryErrors] = useState<CheckoutFormErrors>({});

  const [modalOpen, setModalOpen] = useState(false);
  const [card, setCard] = useState({
    cardNumber: '',
    cardHolderName: '',
    expirationMonth: '',
    expirationYear: '',
    cvv: '',
  });
  const [cardErrors, setCardErrors] = useState<CardFormErrors>({});

  const openModal = () => {
    setCardErrors({});
    setModalOpen(true);
  };
  const closeModal = () => setModalOpen(false);

  // --- Delivery: máscara (teléfono solo dígitos) + error por campo ---
  const onDeliveryChange = (field: keyof CheckoutFormErrors, value: string) => {
    const masked =
      field === 'phone' || field === 'customerPhone'
        ? value.replace(/\D/g, '').slice(0, 15)
        : value;
    if (field === 'address') setAddress(masked);
    else if (field === 'city') setCity(masked);
    else if (field === 'phone') setPhone(masked);
    else if (field === 'customerPhone') setCustomerPhone(masked);
    // El error de este campo se limpia mientras se escribe.
    setDeliveryErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const onDeliveryBlur = (field: keyof CheckoutFormErrors) => {
    const value =
      field === 'address' ? address : field === 'city' ? city : field === 'phone' ? phone : customerPhone;
    setDeliveryErrors((prev) => ({ ...prev, [field]: deliveryFieldError(field, value) }));
  };

  // --- Card: máscara (solo dígitos) + error por campo ---
  const onCardChange = (field: CardField, value: string) => {
    const masked = ['cardNumber', 'expirationMonth', 'expirationYear', 'cvv'].includes(field)
      ? value.replace(/\D/g, '').slice(0, field === 'cardNumber' ? 19 : field === 'cvv' ? 4 : 2)
      : value;
    setCard((prev) => ({ ...prev, [field]: masked }));
    setCardErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const onCardBlur = (field: CardField) => {
    setCardErrors((prev) => ({ ...prev, [field]: cardFieldError(field, card[field]) }));
  };

  const payWithCard = () => {
    const errors = validateCardForm(card);
    setCardErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setPayment({
      cardNumber: card.cardNumber,
      cardHolderName: card.cardHolderName.trim(),
      expirationMonth: card.expirationMonth,
      expirationYear: card.expirationYear,
      cvv: card.cvv,
    });
    setModalOpen(false);
  };

  const goToSummary = () => {
    const nextErrors = validateCheckoutForm({ address, city, phone, customerPhone });
    setDeliveryErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setCustomer({
      name: 'Usuario Demo',
      email: 'demo@test.com',
      phone: customerPhone,
    });
    setDelivery({ address, city, phone });
    goToStep('summary');
  };

  return (
    <Card>
      <h2>Checkout</h2>
      <div className="stack">
        <TextField
          label="Dirección"
          placeholder="Dirección"
          name="address"
          value={address}
          onChange={(e) => onDeliveryChange('address', e.target.value)}
          onBlur={() => onDeliveryBlur('address')}
          error={deliveryErrors.address}
        />
        <TextField
          label="Ciudad"
          placeholder="Ciudad"
          name="city"
          value={city}
          onChange={(e) => onDeliveryChange('city', e.target.value)}
          onBlur={() => onDeliveryBlur('city')}
          error={deliveryErrors.city}
        />
        <TextField
          label="Teléfono de contacto (cliente)"
          placeholder="Teléfono de contacto (cliente)"
          name="customerPhone"
          inputMode="numeric"
          value={customerPhone}
          onChange={(e) => onDeliveryChange('customerPhone', e.target.value)}
          onBlur={() => onDeliveryBlur('customerPhone')}
          error={deliveryErrors.customerPhone}
        />
        <TextField
          label="Teléfono de entrega"
          placeholder="Teléfono de entrega"
          name="phone"
          inputMode="numeric"
          value={phone}
          onChange={(e) => onDeliveryChange('phone', e.target.value)}
          onBlur={() => onDeliveryBlur('phone')}
          error={deliveryErrors.phone}
        />
      </div>

      <div className="mt-4">
        <Button variant="secondary" onClick={openModal}>
          Pay with credit card
        </Button>
      </div>

      <Modal open={modalOpen} title="Datos de la tarjeta" onClose={closeModal}>
        <CardLogos />
        <div className="stack-sm">
          <TextField
            label="Número de tarjeta"
            placeholder="Número de tarjeta"
            name="cardNumber"
            inputMode="numeric"
            value={card.cardNumber}
            onChange={(e) => onCardChange('cardNumber', e.target.value)}
            onBlur={() => onCardBlur('cardNumber')}
            error={cardErrors.cardNumber}
          />
          <TextField
            label="Titular"
            placeholder="Titular"
            name="cardHolderName"
            value={card.cardHolderName}
            onChange={(e) => onCardChange('cardHolderName', e.target.value)}
            onBlur={() => onCardBlur('cardHolderName')}
            error={cardErrors.cardHolderName}
          />
          <div className="row">
            <TextField
              label="Mes (MM)"
              placeholder="Mes (MM)"
              name="expMonth"
              inputMode="numeric"
              value={card.expirationMonth}
              onChange={(e) => onCardChange('expirationMonth', e.target.value)}
              onBlur={() => onCardBlur('expirationMonth')}
              error={cardErrors.expirationMonth}
            />
            <TextField
              label="Año (YY)"
              placeholder="Año (YY)"
              name="expYear"
              inputMode="numeric"
              value={card.expirationYear}
              onChange={(e) => onCardChange('expirationYear', e.target.value)}
              onBlur={() => onCardBlur('expirationYear')}
              error={cardErrors.expirationYear}
            />
            <TextField
              label="CVV"
              placeholder="CVV"
              name="cvv"
              inputMode="numeric"
              value={card.cvv}
              onChange={(e) => onCardChange('cvv', e.target.value)}
              onBlur={() => onCardBlur('cvv')}
              error={cardErrors.cvv}
            />
          </div>
          <div className="row mt-2">
            <Button variant="secondary" onClick={closeModal}>
              Cancelar
            </Button>
            <Button onClick={payWithCard}>Pagar</Button>
          </div>
        </div>
      </Modal>

      <div className="mt-4">
        <Button size="lg" fullWidth disabled={!payment} onClick={goToSummary}>
          Ir al resumen
        </Button>
      </div>
    </Card>
  );
}
