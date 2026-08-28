import { webcrypto } from 'node:crypto';

export interface CardTokenPayload {
  number: string;
  cvc: string;
  exp_month: string;
  exp_year: string;
  card_holder: string;
}

function toBase64Url(input: Uint8Array): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function publicKeyToSpki(publicKey: string): Uint8Array {
  const b64 = publicKey
    .replace(/-----BEGIN PUBLIC KEY-----/g, '')
    .replace(/-----END PUBLIC KEY-----/g, '')
    .replace(/\s+/g, '');
  return Buffer.from(b64, 'base64');
}

/**
 * Builds a JWE compact serialization (RSA-OAEP-256 + A256GCM) of the card payload,
 * exactly as the payment provider's `/tokens/cards` endpoint expects.
 *
 * Critical detail verified against the live sandbox: the JWE AAD (Additional
 * Authenticated Data) MUST be the base64url-encoded protected header, otherwise
 * the tokenization vault fails GCM verification and returns HTTP 502.
 */
export async function encryptCardJwe(card: CardTokenPayload, publicKey: string): Promise<string> {
  const subtle = webcrypto.subtle;

  const rsaPublicKey = await subtle.importKey(
    'spki',
    publicKeyToSpki(publicKey),
    { name: 'RSA-OAEP', hash: 'SHA-256' },
    false,
    ['encrypt'],
  );

  const cek = webcrypto.getRandomValues(new Uint8Array(32));
  const encryptedKey = new Uint8Array(await subtle.encrypt({ name: 'RSA-OAEP' }, rsaPublicKey, cek));

  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const aesKey = await subtle.importKey('raw', cek, { name: 'AES-GCM' }, false, ['encrypt']);

  const header = { alg: 'RSA-OAEP-256', enc: 'A256GCM' };
  const headerB64 = toBase64Url(new TextEncoder().encode(JSON.stringify(header)));
  const plaintext = new TextEncoder().encode(JSON.stringify(card));

  const ciphertextBuffer = await subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(headerB64), tagLength: 128 },
    aesKey,
    plaintext,
  );
  const ciphertext = new Uint8Array(ciphertextBuffer);
  const tagOffset = ciphertext.length - 16;

  return [
    headerB64,
    toBase64Url(encryptedKey),
    toBase64Url(iv),
    toBase64Url(ciphertext.subarray(0, tagOffset)),
    toBase64Url(ciphertext.subarray(tagOffset)),
  ].join('.');
}
