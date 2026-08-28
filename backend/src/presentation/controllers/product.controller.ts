import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { GetProductUseCase } from '../../application/use-cases/get-product.use-case';

@ApiTags('products')
@Controller('products')
export class ProductController {
  constructor(private readonly getProductUseCase: GetProductUseCase) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get a product by id (includes current stock)' })
  async getById(@Param('id') id: string) {
    return this.getProductUseCase.execute(id);
  }
}
