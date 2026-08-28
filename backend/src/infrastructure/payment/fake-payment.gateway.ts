import {
  CreatePaymentRequest,
  PaymentGateway,
  PaymentResult,
} from '../../domain/ports/payment-gateway.port';

/**
 * FAITHFUL OFFLINE SIMULATOR.
 *
 * No network, no secrets. Default behavior mirrors the sandbox test cards:
 *  - 4242424242424242 -> APPROVED
 *  - 4111111111111111 -> DECLINED
 *  - anything else     -> ERROR
 *
 * An optional fixed `PaymentResult` can still be injected for backward
 * compatibility (used by existing tests that need a deterministic outcome).
 */
export class FakePaymentGateway implements PaymentGateway {
  constructor(private readonly fixedResult?: PaymentResult) {}

  async createPayment(request: CreatePaymentRequest): Promise<PaymentResult> {
    if (this.fixedResult) {
      return this.fixedResult;
    }

    const normalized = request.card.number.replace(/\s|-/g, '');

    if (normalized === '4242424242424242') {
      return { status: 'APPROVED', paymentReference: 'SIM-' + request.transactionId };
    }

    if (normalized === '4111111111111111') {
      return { status: 'DECLINED', paymentReference: 'SIM-' + request.transactionId };
    }

    return { status: 'ERROR', message: 'Invalid test card' };
  }
}
