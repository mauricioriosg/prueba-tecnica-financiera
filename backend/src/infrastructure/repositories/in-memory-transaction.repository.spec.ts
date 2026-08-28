import { InMemoryTransactionRepository } from './in-memory-transaction.repository';
import { Transaction } from '../../domain/entities/transaction.entity';
import { TransactionStatus } from '../../domain/value-objects/transaction-status.enum';

const makeTransaction = (id: string) =>
  new Transaction({
    id,
    productId: 'p1',
    customerId: 'c1',
    deliveryId: 'd1',
    subtotal: 10000,
    baseFee: 10000,
    deliveryFee: 5000,
    total: 15000,
    status: TransactionStatus.PENDING,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

describe('InMemoryTransactionRepository', () => {
  it('save stores and returns the transaction', async () => {
    const repo = new InMemoryTransactionRepository();
    const tx = makeTransaction('t1');
    expect(await repo.save(tx)).toBe(tx);
  });

  it('update stores and returns the transaction', async () => {
    const repo = new InMemoryTransactionRepository();
    const tx = makeTransaction('t1');
    expect(await repo.update(tx)).toBe(tx);
  });

  it('findById returns the transaction when present', async () => {
    const repo = new InMemoryTransactionRepository();
    await repo.save(makeTransaction('t1'));
    expect((await repo.findById('t1'))?.id).toBe('t1');
  });

  it('findById returns null when absent', async () => {
    const repo = new InMemoryTransactionRepository();
    expect(await repo.findById('nope')).toBeNull();
  });
});
