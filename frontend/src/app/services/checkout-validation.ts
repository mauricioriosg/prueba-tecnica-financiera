import { CheckoutFormErrors, CardFormErrors } from '../models/validation';
import { deliverySchema, cardSchema } from '../models/checkout.schema';

export function validateCheckoutForm(input: {
  address: string;
  city: string;
  phone: string;
  customerPhone: string;
}): CheckoutFormErrors {
  const result = deliverySchema.safeParse(input);
  if (result.success) {
    return {};
  }

  const errors: CheckoutFormErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof CheckoutFormErrors;
    if (key && !errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}

export function validateCardForm(input: {
  cardNumber: string;
  cardHolderName: string;
  expirationMonth: string;
  expirationYear: string;
  cvv: string;
}): CardFormErrors {
  const result = cardSchema.safeParse(input);
  if (result.success) {
    return {};
  }

  const errors: CardFormErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof CardFormErrors;
    if (key && !errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}
