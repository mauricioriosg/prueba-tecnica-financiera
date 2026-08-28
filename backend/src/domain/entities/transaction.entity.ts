import { TransactionStatus } from '../value-objects/transaction-status.enum';

export interface TransactionProps {
  id: string;
  productId: string;
  customerId: string;
  deliveryId: string;
  subtotal: number;
  baseFee: number;
  deliveryFee: number;
  total: number;
  status: TransactionStatus;
  paymentReference?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class Transaction {
  constructor(private readonly props: TransactionProps) {}

  get id(): string {
    return this.props.id;
  }

  get status(): TransactionStatus {
    return this.props.status;
  }

  toPrimitives(): TransactionProps {
    return { ...this.props };
  }

  markApproved(paymentReference?: string): Transaction {
    return new Transaction({
      ...this.props,
      status: TransactionStatus.APPROVED,
      paymentReference,
      updatedAt: new Date(),
    });
  }

  markDeclined(paymentReference?: string): Transaction {
    return new Transaction({
      ...this.props,
      status: TransactionStatus.DECLINED,
      paymentReference,
      updatedAt: new Date(),
    });
  }

  markError(paymentReference?: string): Transaction {
    return new Transaction({
      ...this.props,
      status: TransactionStatus.ERROR,
      paymentReference,
      updatedAt: new Date(),
    });
  }
}
