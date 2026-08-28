import { PostgresTransactionRepository } from './postgres-transaction.repository';
import { Transaction } from '../../domain/entities/transaction.entity';
import { TransactionStatus } from '../../domain/value-objects/transaction-status.enum';
import { TransactionRecord } from '../persistence/transaction-record';

const makeSql = () => ({ query: jest.fn() } as any);

const makeTransaction = (status: TransactionStatus = TransactionStatus.PENDING) =>
  new Transaction({
    id: 't1',
    productId: 'p1',
    customerId: 'c1',
    deliveryId: 'd1',
    subtotal: 10000,
    baseFee: 10000,
    deliveryFee: 5000,
    total: 15000,
    status,
    paymentReference: 'REF-1',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-02'),
  });

describe('PostgresTransactionRepository', () => {
  it('save runs the INSERT with the record fields', async () => {
    const sql = makeSql();
    const repo = new PostgresTransactionRepository(sql);
    const tx = makeTransaction();

    const result = await repo.save(tx);

    expect(sql.query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO transactions'),
      [
        't1',
        'p1',
        'c1',
        'd1',
        10000,
        10000,
        5000,
        15000,
        'PENDING',
        'REF-1',
        expect.any(Date),
        expect.any(Date),
      ],
    );
    expect(result).toBe(tx);
  });

  it('update runs the UPDATE with id, status, paymentReference and updatedAt', async () => {
    const sql = makeSql();
    const repo = new PostgresTransactionRepository(sql);
    const tx = makeTransaction(TransactionStatus.APPROVED);

    const result = await repo.update(tx);

    expect(sql.query).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE transactions SET status = $2'),
      ['t1', 'APPROVED', 'REF-1', expect.any(Date)],
    );
    expect(result).toBe(tx);
  });

  it('findById maps the row to a domain Transaction', async () => {
    const sql = makeSql();
    const row: TransactionRecord = {
      id: 't1',
      productId: 'p1',
      customerId: 'c1',
      deliveryId: 'd1',
      subtotal: 10000,
      baseFee: 10000,
      deliveryFee: 5000,
      total: 15000,
      status: 'APPROVED',
      paymentReference: 'REF-1',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-02'),
    };
    sql.query.mockResolvedValue([row]);
    const repo = new PostgresTransactionRepository(sql);

    const result = await repo.findById('t1');

    expect(sql.query).toHaveBeenCalledWith(
      expect.stringContaining('FROM transactions'),
      ['t1'],
    );
    expect(result?.status).toBe(TransactionStatus.APPROVED);
    expect(result?.toPrimitives().paymentReference).toBe('REF-1');
  });

  it('findById returns null when no rows', async () => {
    const sql = makeSql();
    sql.query.mockResolvedValue([]);
    const repo = new PostgresTransactionRepository(sql);
    expect(await repo.findById('missing')).toBeNull();
  });
});
