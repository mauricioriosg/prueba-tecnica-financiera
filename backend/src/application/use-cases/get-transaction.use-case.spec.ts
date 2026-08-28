import { GetTransactionUseCase } from './get-transaction.use-case';
import { Transaction } from '../../domain/entities/transaction.entity';
import { TransactionStatus } from '../../domain/value-objects/transaction-status.enum';
import { ApplicationError } from '../errors/application.error';

describe('GetTransactionUseCase', () => {
  const makeTransaction = () =>
    new Transaction({
      id: 'tx-1',
      productId: 'product-1',
      customerId: 'customer-1',
      deliveryId: 'delivery-1',
      subtotal: 10000,
      baseFee: 10000,
      deliveryFee: 5000,
      total: 15000,
      status: TransactionStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

  it('returns the transaction primitives when found', async () => {
    const transactionRepository = { findById: jest.fn().mockResolvedValue(makeTransaction()) } as any;
    const useCase = new GetTransactionUseCase(transactionRepository);

    const result = await useCase.execute('tx-1');

    expect(transactionRepository.findById).toHaveBeenCalledWith('tx-1');
    expect(result.id).toBe('tx-1');
  });

  it('throws TRANSACTION_NOT_FOUND when missing', async () => {
    const transactionRepository = { findById: jest.fn().mockResolvedValue(null) } as any;
    const useCase = new GetTransactionUseCase(transactionRepository);

    await expect(useCase.execute('missing')).rejects.toMatchObject({
      code: 'TRANSACTION_NOT_FOUND',
      statusCode: 404,
    });
  });
});
