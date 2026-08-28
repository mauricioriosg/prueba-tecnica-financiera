import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEmail, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CheckoutCustomerInput {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  phone: string;
}

export class CheckoutDeliveryInput {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  phone: string;
}

export class CheckoutPaymentInput {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  cardNumber: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  cardHolderName: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  expirationMonth: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  expirationYear: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  cvv: string;
}

export class ProcessCheckoutRequest {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty()
  @ValidateNested()
  @Type(() => CheckoutCustomerInput)
  customer: CheckoutCustomerInput;

  @ApiProperty()
  @ValidateNested()
  @Type(() => CheckoutDeliveryInput)
  delivery: CheckoutDeliveryInput;

  @ApiProperty()
  @ValidateNested()
  @Type(() => CheckoutPaymentInput)
  payment: CheckoutPaymentInput;
}
