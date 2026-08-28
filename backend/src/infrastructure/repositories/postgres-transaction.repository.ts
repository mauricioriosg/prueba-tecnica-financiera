import { Transaction } from '../../domain/entities/transaction.entity';
import { TransactionRepository } from '../../domain/ports/transaction-repository.port';
import { SqlExecutor } from '../database/sql-executor';
import { TransactionMapper } from '../persistence/transaction.mapper';
import { TransactionRecord } from '../persistence/transaction-record';

export class PostgresTransactionRepository implements TransactionRepository {
  constructor(private readonly sql: SqlExecutor) {}

  async save(transaction: Transaction): Promise<Transaction> {
    const record = TransactionMapper.toRecord(transaction);

    await this.sql.query(
      'INSERT INTO transactions (id, product_id, customer_id, delivery_id, subtotal, base_fee, delivery_fee, total, status, payment_reference, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)',
      [
        record.id,
        record.productId,
        record.customerId,
        record.deliveryId,
        record.subtotal,
        record.baseFee,
        record.deliveryFee,
        record.total,
        record.status,
        record.paymentReference ?? null,
        record.createdAt,
        record.updatedAt,
      ],
    );

    return transaction;
  }

  async update(transaction: Transaction): Promise<Transaction> {
    const record = TransactionMapper.toRecord(transaction);

    await this.sql.query(
      'UPDATE transactions SET status = $2, payment_reference = $3, updated_at = $4 WHERE id = $1',
      [record.id, record.status, record.paymentReference ?? null, record.updatedAt],
    );

    return transaction;
  }

  async findById(id: string): Promise<Transaction | null> {
    const rows = await this.sql.query<TransactionRecord>(
      'SELECT id, product_id AS "productId", customer_id AS "customerId", delivery_id AS "deliveryId", subtotal, base_fee AS "baseFee", delivery_fee AS "deliveryFee", total, status, payment_reference AS "paymentReference", created_at AS "createdAt", updated_at AS "updatedAt" FROM transactions WHERE id = $1 LIMIT 1',
      [id],
    );

    if (rows.length === 0) {
      return null;
    }

    return TransactionMapper.toDomain(rows[0]);
  }
}
