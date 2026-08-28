export interface CheckoutFormErrors {
  address?: string;
  city?: string;
  phone?: string;
  customerPhone?: string;
}

export interface CardFormErrors {
  cardNumber?: string;
  cardHolderName?: string;
  expirationMonth?: string;
  expirationYear?: string;
  cvv?: string;
}
