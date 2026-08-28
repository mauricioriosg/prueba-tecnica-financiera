import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { GetDeliveryUseCase } from '../../application/use-cases/get-delivery.use-case';

@ApiTags('deliveries')
@Controller('deliveries')
export class DeliveryController {
  constructor(private readonly getDeliveryUseCase: GetDeliveryUseCase) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get a delivery by id' })
  async getById(@Param('id') id: string) {
    return this.getDeliveryUseCase.execute(id);
  }
}
