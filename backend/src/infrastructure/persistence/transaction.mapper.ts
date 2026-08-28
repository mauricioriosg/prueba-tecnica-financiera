import { Transaction } from '../../domain/entities/transaction.entity';
import { TransactionStatus } from '../../domain/value-objects/transaction-status.enum';
import { TransactionRecord } from './transaction-record';

export class TransactionMapper {
  static toDomain(record: TransactionRecord): Transaction {
    return new Transaction({
      id: record.id,
      productId: record.productId,
      customerId: record.customerId,
      deliveryId: record.deliveryId,
      subtotal: record.subtotal,
      baseFee: record.baseFee,
      deliveryFee: record.deliveryFee,
      total: record.total,
      status: record.status as TransactionStatus,
      paymentReference: record.paymentReference,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  static toRecord(transaction: Transaction): TransactionRecord {
    const data = transaction.toPrimitives();
    return {
      id: data.id,
      productId: data.productId,
      customerId: data.customerId,
      deliveryId: data.deliveryId,
      subtotal: data.subtotal,
      baseFee: data.baseFee,
      deliveryFee: data.deliveryFee,
      total: data.total,
      status: data.status,
      paymentReference: data.paymentReference,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  }
}
