export interface PaymentSandboxConfig {
  baseUrl: string;
  publicKey: string;
  privateKey: string;
  integritySecret: string;
  acceptanceToken?: string;
}

export function getPaymentSandboxConfig(): PaymentSandboxConfig {
  return {
    baseUrl: process.env.PAYMENT_API_URL ?? '',
    publicKey: process.env.PAYMENT_PUBLIC_KEY ?? '',
    privateKey: process.env.PAYMENT_PRIVATE_KEY ?? '',
    integritySecret: process.env.PAYMENT_INTEGRITY_SECRET ?? '',
    acceptanceToken: process.env.PAYMENT_ACCEPTANCE_TOKEN,
  };
}

export function isSandboxConfigured(): boolean {
  const config = getPaymentSandboxConfig();
  return Boolean(config.baseUrl && config.publicKey && config.privateKey && config.integritySecret);
}
