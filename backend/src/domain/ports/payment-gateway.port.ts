export type PaymentStatus = 'APPROVED' | 'DECLINED' | 'ERROR';

export interface PaymentCard {
  number: string;
  holderName: string;
  expirationMonth: string;
  expirationYear: string;
  cvv: string;
}

export interface CreatePaymentRequest {
  transactionId: string;
  reference: string; // payment reference == transaction id
  amount: number; // COP pesos (whole units); gateway converts to cents (*100)
  currency: string; // 'COP'
  customerEmail: string;
  card: PaymentCard;
}

export interface PaymentResult {
  status: PaymentStatus;
  paymentReference?: string;
  message?: string;
}

export interface PaymentGateway {
  createPayment(request: CreatePaymentRequest): Promise<PaymentResult>;
}
