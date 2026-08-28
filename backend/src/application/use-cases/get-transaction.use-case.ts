import { TransactionRepository } from '../../domain/ports/transaction-repository.port';
import { ApplicationError } from '../errors/application.error';

export class GetTransactionUseCase {
  constructor(private readonly transactionRepository: TransactionRepository) {}

  async execute(id: string) {
    const transaction = await this.transactionRepository.findById(id);

    if (!transaction) {
      throw new ApplicationError('Transaction not found', 'TRANSACTION_NOT_FOUND', 404);
    }

    return transaction.toPrimitives();
  }
}
