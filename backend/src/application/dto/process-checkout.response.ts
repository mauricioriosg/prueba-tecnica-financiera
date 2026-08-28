import { ApiProperty } from '@nestjs/swagger';
import { TransactionStatus } from '../../domain/value-objects/transaction-status.enum';

export class ProcessCheckoutResponse {
  @ApiProperty() transactionId: string;
  @ApiProperty({ enum: TransactionStatus }) status: TransactionStatus;
  @ApiProperty() baseFee: number;
  @ApiProperty() deliveryFee: number;
  @ApiProperty() total: number;
  @ApiProperty({ required: false }) paymentReference?: string;
}
