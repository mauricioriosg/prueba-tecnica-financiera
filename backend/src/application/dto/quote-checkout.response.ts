import { ApiProperty } from '@nestjs/swagger';

export class QuoteCheckoutResponse {
  @ApiProperty() productId: string;
  @ApiProperty() baseFee: number;
  @ApiProperty() deliveryFee: number;
  @ApiProperty() total: number;
}
