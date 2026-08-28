export interface CheckoutCustomer {
  name: string;
  email: string;
  phone: string;
}

export interface CheckoutDelivery {
  address: string;
  city: string;
  phone: string;
}

export interface CheckoutPayment {
  cardNumber: string;
  cardHolderName: string;
  expirationMonth: string;
  expirationYear: string;
  cvv: string;
}

export interface CheckoutRequest {
  productId: string;
  customer: CheckoutCustomer;
  delivery: CheckoutDelivery;
  payment: CheckoutPayment;
}

export interface CheckoutResult {
  transactionId: string;
  status: 'PENDING' | 'APPROVED' | 'DECLINED' | 'ERROR';
  baseFee: number;
  deliveryFee: number;
  total: number;
  paymentReference?: string;
}

export interface Quote {
  productId: string;
  baseFee: number;
  deliveryFee: number;
  total: number;
}
