import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { GetCustomerUseCase } from '../../application/use-cases/get-customer.use-case';

@ApiTags('customers')
@Controller('customers')
export class CustomerController {
  constructor(private readonly getCustomerUseCase: GetCustomerUseCase) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get a customer by id' })
  async getById(@Param('id') id: string) {
    return this.getCustomerUseCase.execute(id);
  }
}
