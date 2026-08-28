export interface TransactionRecord {
  id: string;
  productId: string;
  customerId: string;
  deliveryId: string;
  subtotal: number;
  baseFee: number;
  deliveryFee: number;
  total: number;
  status: string;
  paymentReference?: string;
  createdAt: Date;
  updatedAt: Date;
}
