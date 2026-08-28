import { Body, Controller, Headers, Inject, Post, UseFilters } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ProcessCheckoutRequest } from '../../application/dto/process-checkout.request';
import { ProcessCheckoutResponse } from '../../application/dto/process-checkout.response';
import { ProcessCheckoutUseCase } from '../../application/use-cases/process-checkout.use-case';
import { QuoteCheckoutUseCase } from '../../application/use-cases/quote-checkout.use-case';
import { QuoteCheckoutRequest } from '../../application/dto/quote-checkout.request';
import { QuoteCheckoutResponse } from '../../application/dto/quote-checkout.response';
import { ApplicationErrorFilter } from '../filters/application-error.filter';
import { IdempotencyStore } from '../../application/services/idempotency.store';
import { IDEMPOTENCY_STORE } from '../../application/tokens';

@ApiTags('checkout')
@Controller('checkout')
@UseFilters(ApplicationErrorFilter)
export class CheckoutController {
  constructor(
    private readonly processCheckoutUseCase: ProcessCheckoutUseCase,
    private readonly quoteCheckoutUseCase: QuoteCheckoutUseCase,
    @Inject(IDEMPOTENCY_STORE) private readonly idempotency: IdempotencyStore,
  ) {}

  @Post()
  @ApiOperation({
    summary:
      'Process a full checkout: create PENDING transaction, process payment, update transaction, assign delivery and update stock',
  })
  async checkout(
    @Body() request: ProcessCheckoutRequest,
    @Headers('idempotency-key') idempotencyKey?: string,
  ): Promise<ProcessCheckoutResponse> {
    if (idempotencyKey && this.idempotency.has(idempotencyKey)) {
      return this.idempotency.get(idempotencyKey) as ProcessCheckoutResponse;
    }

    const result = await this.processCheckoutUseCase.execute(request);

    if (idempotencyKey) {
      this.idempotency.set(idempotencyKey, result);
    }

    return result;
  }

  @Post('quote')
  @ApiOperation({
    summary: 'Calculate base + delivery fees for a product without processing the payment',
  })
  async quote(@Body() request: QuoteCheckoutRequest): Promise<QuoteCheckoutResponse> {
    return this.quoteCheckoutUseCase.execute(request);
  }
}
