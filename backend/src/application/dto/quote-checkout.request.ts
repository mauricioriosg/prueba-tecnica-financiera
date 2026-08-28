import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class QuoteCheckoutRequest {
  @ApiProperty({ description: 'Product id to quote fees for' })
  @IsString()
  @IsNotEmpty()
  productId: string;
}
