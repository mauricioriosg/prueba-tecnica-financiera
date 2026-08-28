import { buildIntegritySignature, toAmountInCents } from './sandbox-integrity.util';

describe('sandbox-integrity.util', () => {
  it('matches the official sandbox test vector', () => {
    const signature = buildIntegritySignature({
      reference: 'sk8-438k4-xmxm392-sn2m',
      amountInCents: 2490000,
      currency: 'COP',
      integritySecret: 'prod_integrity_Z5mMke9x0k8gpErbDqwrJXMqsI6SFli6',
    });
    expect(signature).toBe(
      '37c8407747e595535433ef8f6a811d853cd943046624a0ec04662b17bbf33bf5',
    );
  });

  it('converts whole COP pesos to cents', () => {
    expect(toAmountInCents(15000)).toBe(1500000);
  });
});
