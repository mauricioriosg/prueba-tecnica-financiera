import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { GetTransactionUseCase } from '../../application/use-cases/get-transaction.use-case';

@ApiTags('transactions')
@Controller('transactions')
export class TransactionController {
  constructor(private readonly getTransactionUseCase: GetTransactionUseCase) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get a transaction by id' })
  async getById(@Param('id') id: string) {
    return this.getTransactionUseCase.execute(id);
  }
}
