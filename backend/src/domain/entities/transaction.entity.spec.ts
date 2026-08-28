import { Transaction } from './transaction.entity';
import { TransactionStatus } from '../value-objects/transaction-status.enum';

describe('Transaction', () => {
  const props = {
    id: 'tx-1',
    productId: 'product-1',
    customerId: 'customer-1',
    deliveryId: 'delivery-1',
    subtotal: 10000,
    baseFee: 10000,
    deliveryFee: 5000,
    total: 15000,
    status: TransactionStatus.PENDING,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  it('exposes id and status getters', () => {
    const transaction = new Transaction(props);
    expect(transaction.id).toBe('tx-1');
    expect(transaction.status).toBe(TransactionStatus.PENDING);
  });

  it('toPrimitives returns a shallow copy of the props', () => {
    const transaction = new Transaction(props);
    const primitives = transaction.toPrimitives();
    expect(primitives).toEqual(props);
    expect(primitives).not.toBe(props);
  });

  it('markApproved sets APPROVED with the payment reference', () => {
    const transaction = new Transaction(props);
    const approved = transaction.markApproved('REF-1');
    expect(approved.status).toBe(TransactionStatus.APPROVED);
    expect(approved.toPrimitives().paymentReference).toBe('REF-1');
    expect(approved.toPrimitives().updatedAt).not.toBe(props.updatedAt);
  });

  it('markDeclined sets DECLINED with the payment reference', () => {
    const transaction = new Transaction(props);
    const declined = transaction.markDeclined('REF-2');
    expect(declined.status).toBe(TransactionStatus.DECLINED);
    expect(declined.toPrimitives().paymentReference).toBe('REF-2');
  });

  it('markError sets ERROR with the payment reference', () => {
    const transaction = new Transaction(props);
    const errored = transaction.markError('REF-3');
    expect(errored.status).toBe(TransactionStatus.ERROR);
    expect(errored.toPrimitives().paymentReference).toBe('REF-3');
  });

  it('returns a new instance without mutating the original', () => {
    const transaction = new Transaction(props);
    const approved = transaction.markApproved();
    expect(transaction.status).toBe(TransactionStatus.PENDING);
    expect(approved).not.toBe(transaction);
  });
});
