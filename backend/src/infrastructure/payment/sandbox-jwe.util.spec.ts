import { webcrypto } from 'node:crypto';
import { encryptCardJwe, CardTokenPayload } from './sandbox-jwe.util';

async function roundTrip(card: CardTokenPayload): Promise<void> {
  const kp = (await webcrypto.subtle.generateKey(
    { name: 'RSA-OAEP', hash: 'SHA-256', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) },
    true,
    ['encrypt', 'decrypt'],
  )) as any;
  const publicKey = kp.publicKey;
  const privateKey = kp.privateKey;

  const spki = await webcrypto.subtle.exportKey('spki', publicKey);
  const pem =
    '-----BEGIN PUBLIC KEY-----\n' + Buffer.from(spki).toString('base64') + '\n-----END PUBLIC KEY-----';

  const jwe = await encryptCardJwe(card, pem);
  const parts = jwe.split('.');
  if (parts.length !== 5) throw new Error('JWE must have 5 segments');

  const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString());
  if (header.alg !== 'RSA-OAEP-256' || header.enc !== 'A256GCM') {
    throw new Error('unexpected JWE header: ' + JSON.stringify(header));
  }

  const encKey = Buffer.from(parts[1], 'base64url');
  const cekBuf = await webcrypto.subtle.decrypt({ name: 'RSA-OAEP' }, privateKey, encKey);
  const cek = new Uint8Array(cekBuf);

  const iv = Buffer.from(parts[2], 'base64url');
  const ciphertext = Buffer.from(parts[3], 'base64url');
  const tag = Buffer.from(parts[4], 'base64url');
  const aesKey = await webcrypto.subtle.importKey('raw', cek, { name: 'AES-GCM' }, false, ['decrypt']);
  const plaintextBuf = await webcrypto.subtle.decrypt(
    { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(parts[0]), tagLength: 128 },
    aesKey,
    Buffer.concat([ciphertext, tag]),
  );
  const decrypted = JSON.parse(new TextDecoder().decode(plaintextBuf));
  expect(decrypted).toEqual(card);
}

describe('encryptCardJwe', () => {
  it('produces a JWE that round-trips back to the card payload', async () => {
    const card: CardTokenPayload = {
      number: '4242424242424242',
      cvc: '123',
      exp_month: '12',
      exp_year: '29',
      card_holder: 'Test User',
    };
    await roundTrip(card);
  });
});
