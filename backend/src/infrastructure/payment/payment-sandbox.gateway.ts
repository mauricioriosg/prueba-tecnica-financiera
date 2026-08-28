import axios from 'axios';
import {
  CreatePaymentRequest,
  PaymentGateway,
  PaymentResult,
  PaymentStatus,
} from '../../domain/ports/payment-gateway.port';
import { getPaymentSandboxConfig, isSandboxConfigured } from './payment-sandbox.config';
import { buildIntegritySignature, toAmountInCents } from './sandbox-integrity.util';
import { encryptCardJwe } from './sandbox-jwe.util';

/**
 * Minimal HTTP surface used by the gateway. The real `axios` module satisfies
 * this shape; tests inject a mock via the constructor (jest.mock('axios') or
 * a hand-rolled stub) so no network is touched.
 */
export interface HttpClient {
  post: (url: string, data?: unknown, config?: unknown) => Promise<{ data: unknown }>;
  get: (url: string, config?: unknown) => Promise<{ data: unknown }>;
}

export class PaymentSandboxGateway implements PaymentGateway {
  constructor(private readonly httpClient: HttpClient = axios as unknown as HttpClient) {}

  async createPayment(request: CreatePaymentRequest): Promise<PaymentResult> {
    if (!isSandboxConfigured()) {
      return { status: 'ERROR', message: 'Payment sandbox not configured' };
    }

    const config = getPaymentSandboxConfig();
    const { baseUrl, publicKey, privateKey, integritySecret } = config;
    const card = request.card;

    try {
      // a) Fetch the RSA public key used to encrypt the card (JWE)
      const keyResponse = await this.httpClient.get(`${baseUrl}/tokens/keys/tokenization`, {
        headers: { Authorization: `Bearer ${publicKey}` },
      });
      const publicKeyPem = (keyResponse.data as { data: { publicKey: string } }).data.publicKey;

      // b) Encrypt the card with JWE (RSA-OAEP-256 + A256GCM) and tokenize it
      const payload = await encryptCardJwe(
        {
          number: card.number.replace(/\s|-/g, ''),
          cvc: card.cvv,
          exp_month: card.expirationMonth,
          exp_year: card.expirationYear,
          card_holder: card.holderName,
        },
        publicKeyPem,
      );
      const tokenResponse = await this.httpClient.post(
        `${baseUrl}/tokens/cards`,
        { payload },
        { headers: { Authorization: `Bearer ${publicKey}` } },
      );
      const token = (tokenResponse.data as { data: { id: string } }).data.id;

      // c) Fetch the acceptance token required by the transaction
      const merchantResponse = await this.httpClient.get(`${baseUrl}/merchants/${publicKey}`, {
        headers: { Authorization: `Bearer ${publicKey}` },
      });
      const acceptanceToken = (
        merchantResponse.data as { data: { presigned_acceptance: { acceptance_token: string } } }
      ).data.presigned_acceptance.acceptance_token;

      // d) Build amount + integrity signature
      const amountInCents = toAmountInCents(request.amount);
      const currency = request.currency ?? 'COP';
      const signature = buildIntegritySignature({
        reference: request.reference,
        amountInCents,
        currency,
        integritySecret,
      });

      // e) Create the transaction
      const transactionBody = {
        amount_in_cents: amountInCents,
        currency,
        customer_email: request.customerEmail,
        payment_method: { type: 'CARD', token, installments: 1 },
        reference: request.reference,
        signature,
        acceptance_token: acceptanceToken,
      };
      const txResponse = await this.httpClient.post(`${baseUrl}/transactions`, transactionBody, {
        headers: { Authorization: `Bearer ${privateKey}` },
      });
      const created = (txResponse.data as { data: { id: string; status: string } }).data;

      // f) Resolve final status (newly created transactions may be PENDING until polled)
      let status: PaymentStatus;
      if (
        created.status === 'APPROVED' ||
        created.status === 'DECLINED' ||
        created.status === 'ERROR'
      ) {
        status = created.status as PaymentStatus;
      } else {
        const getResponse = await this.httpClient.get(`${baseUrl}/transactions/${created.id}`, {
          headers: { Authorization: `Bearer ${publicKey}` },
        });
        status = (getResponse.data as { data: { status: string } }).data.status as PaymentStatus;
      }

      return {
        status,
        paymentReference: created.id,
        message: status === 'ERROR' ? 'Payment transaction error' : undefined,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      return { status: 'ERROR', message: String(message) };
    }
  }
}
