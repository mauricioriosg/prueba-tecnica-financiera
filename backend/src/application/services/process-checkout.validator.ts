import { ApplicationError } from '../errors/application.error';
import { ProcessCheckoutRequest } from '../dto/process-checkout.request';

function required(value: string | undefined | null, field: string) {
  if (!value || value.trim().length === 0) {
    throw new ApplicationError(`${field} is required`, 'VALIDATION_ERROR', 400);
  }
}

export function validateProcessCheckoutRequest(request: ProcessCheckoutRequest): void {
  required(request.productId, 'productId');

  required(request.customer?.name, 'customer.name');
  required(request.customer?.email, 'customer.email');
  required(request.customer?.phone, 'customer.phone');

  required(request.delivery?.address, 'delivery.address');
  required(request.delivery?.city, 'delivery.city');
  required(request.delivery?.phone, 'delivery.phone');

  required(request.payment?.cardNumber, 'payment.cardNumber');
  required(request.payment?.cardHolderName, 'payment.cardHolderName');
  required(request.payment?.expirationMonth, 'payment.expirationMonth');
  required(request.payment?.expirationYear, 'payment.expirationYear');
  required(request.payment?.cvv, 'payment.cvv');
}
