import { TransactionController } from './transaction.controller';
import { GetTransactionUseCase } from '../../application/use-cases/get-transaction.use-case';

describe('TransactionController', () => {
  it('delegates getById to GetTransactionUseCase', async () => {
    const execute = jest.fn().mockResolvedValue({ id: 't1', status: 'APPROVED' });
    const controller = new TransactionController({ execute } as unknown as GetTransactionUseCase);

    const result = await controller.getById('t1');

    expect(execute).toHaveBeenCalledWith('t1');
    expect(result.id).toBe('t1');
  });

  it('propagates errors thrown by the use case', async () => {
    const execute = jest.fn().mockRejectedValue(new Error('Transaction not found'));
    const controller = new TransactionController({ execute } as unknown as GetTransactionUseCase);

    await expect(controller.getById('missing')).rejects.toThrow('Transaction not found');
  });
});
