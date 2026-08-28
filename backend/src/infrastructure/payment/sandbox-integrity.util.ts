import { createHash } from 'crypto';

export function toAmountInCents(amountPesos: number): number {
  return Math.round(amountPesos * 100);
}

export interface IntegritySignatureInput {
  reference: string;
  amountInCents: number;
  currency: string;
  integritySecret: string;
}

/**
 * Payment integrity signature.
 *
 * VERIFIED vector (no separators, order matters):
 * SHA256(reference + amount_in_cents + currency + integrity_secret)
 *
 * Official test: reference "sk8-438k4-xmxm392-sn2m", amount_in_cents 2490000,
 * currency "COP", integrity_secret "prod_integrity_Z5mMke9x0k8gpErbDqwrJXMqsI6SFli6"
 * -> "37c8407747e595535433ef8f6a811d853cd943046624a0ec04662b17bbf33bf5"
 */
export function buildIntegritySignature(input: IntegritySignatureInput): string {
  const raw = `${input.reference}${input.amountInCents}${input.currency}${input.integritySecret}`;
  return createHash('sha256').update(raw).digest('hex');
}
