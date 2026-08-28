import { Transaction } from '../../domain/entities/transaction.entity';
import { TransactionRepository } from '../../domain/ports/transaction-repository.port';

export class InMemoryTransactionRepository implements TransactionRepository {
  private readonly items = new Map<string, Transaction>();

  async save(transaction: Transaction): Promise<Transaction> {
    this.items.set(transaction.id, transaction);
    return transaction;
  }

  async update(transaction: Transaction): Promise<Transaction> {
    this.items.set(transaction.id, transaction);
    return transaction;
  }

  async findById(id: string): Promise<Transaction | null> {
    return this.items.get(id) ?? null;
  }
}
