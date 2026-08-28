import { z } from 'zod';
import { isLuhnValid } from '../utils/luhn';

export const deliverySchema = z.object({
  address: z.string().trim().min(1, 'La dirección es obligatoria'),
  city: z.string().trim().min(1, 'La ciudad es obligatoria'),
  phone: z.string().trim().min(7, 'Ingresá un teléfono válido'),
  customerPhone: z.string().trim().min(7, 'Ingresá un teléfono de contacto válido'),
});

export const cardSchema = z.object({
  cardNumber: z
    .string()
    .refine((v) => isLuhnValid(v), 'La tarjeta no es válida. Revisá el número e intentá de nuevo.'),
  cardHolderName: z.string().trim().min(1, 'El titular es obligatorio'),
  expirationMonth: z.string().regex(/^(0[1-9]|1[0-2])$/, 'El mes debe tener formato MM'),
  expirationYear: z.string().regex(/^\d{2}$/, 'El año debe tener formato AA'),
  cvv: z.string().regex(/^\d{3,4}$/, 'El CVV debe tener 3 o 4 dígitos'),
});

export type DeliveryInput = z.infer<typeof deliverySchema>;
export type CardInput = z.infer<typeof cardSchema>;
