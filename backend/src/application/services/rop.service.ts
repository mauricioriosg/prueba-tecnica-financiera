import { ApplicationError } from '../errors/application.error';
import { FeePolicy } from '../../domain/ports/fee-policy.port';
import { Product } from '../../domain/entities/product.entity';

/**
 * Regla de Oro de Pagos (ROP): seguridad y consistencia en el cobro.
 *
 * 1. El total NUNCA se calcula en el cliente: se deriva en el servidor a partir
 *    del precio real del producto y la política de fee (assertAuthoritativeTotal).
 * 2. La tarjeta se valida con el algoritmo de Luhn antes de enviarla a la
 *    pasarela, para no enviar datos inválidos y fallar rápido (enforceCardRop).
 * 3. El número de tarjeta no se persiste jamás (va directo a la pasarela).
 */
export function isLuhnValid(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.length < 12) {
    return false;
  }

  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = digits.charCodeAt(i) - 48;
    if (double) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
    double = !double;
  }

  return sum % 10 === 0;
}

export function enforceCardRop(cardNumber: string): void {
  if (!isLuhnValid(cardNumber)) {
    throw new ApplicationError(
      'La tarjeta no pasa la validación de la Regla de Oro de Pagos (Luhn)',
      'CARD_LUHN_INVALID',
      422,
    );
  }
}

export function assertAuthoritativeTotal(
  product: Product,
  feePolicy: FeePolicy,
  quantity = 1,
): { baseFee: number; deliveryFee: number; total: number } {
  const { baseFee, deliveryFee } = feePolicy.calculate({ price: product.price, quantity });
  return { baseFee, deliveryFee, total: baseFee + deliveryFee };
}
