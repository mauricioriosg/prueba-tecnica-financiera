import { TransactionMapper } from './transaction.mapper';
import { Transaction } from '../../domain/entities/transaction.entity';
import { TransactionStatus } from '../../domain/value-objects/transaction-status.enum';

describe('TransactionMapper', () => {
  const transaction = new Transaction({
    id: 't1',
    productId: 'p1',
    customerId: 'c1',
    deliveryId: 'd1',
    subtotal: 10000,
    baseFee: 10000,
    deliveryFee: 5000,
    total: 15000,
    status: TransactionStatus.APPROVED,
    paymentReference: 'REF-1',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-02'),
  });

  it('round-trips toRecord/fromRecord with a payment reference', () => {
    const record = TransactionMapper.toRecord(transaction);
    const restored = TransactionMapper.toDomain(record);
    expect(restored.toPrimitives()).toEqual(transaction.toPrimitives());
  });

  it('round-trips without a payment reference', () => {
    const noRef = transaction.markApproved();
    const record = TransactionMapper.toRecord(noRef);
    expect(record.paymentReference).toBeUndefined();
    const restored = TransactionMapper.toDomain(record);
    expect(restored.toPrimitives().paymentReference).toBeUndefined();
  });
});
