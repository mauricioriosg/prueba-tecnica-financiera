/**
 * Typed error model for the frontend, mirroring the backend's contract.
 *
 * The backend's `ApplicationErrorFilter` answers every thrown `ApplicationError`
 * with a JSON body of the shape `{ code, message }` plus the HTTP status
 * (e.g. 404 PRODUCT_NOT_FOUND, 409 PRODUCT_OUT_OF_STOCK, 422 CARD_LUHN_INVALID).
 * When the request never reaches the server we model that as a network error.
 *
 * The model is a plain, serializable object (not a class instance) so it can
 * live safely in the Redux store and travel through the serializable-state
 * middleware without warnings.
 */
export interface ApiError {
  code: string;
  message: string;
  statusCode: number;
  isNetwork: boolean;
}

export interface ApiErrorBody {
  code?: string;
  message?: string;
}

export async function apiErrorFromResponse(response: Response): Promise<ApiError> {
  const fallbackCode = `HTTP_${response.status}`;
  let code = fallbackCode;
  let message = response.statusText || 'Ocurrió un error en la solicitud';

  try {
    const body = (await response.json()) as ApiErrorBody;
    if (body?.code) {
      code = body.code;
    }
    if (body?.message) {
      message = body.message;
    }
  } catch {
    // Body was not valid JSON; keep the defaults derived from the status.
  }

  return { code, message, statusCode: response.status, isNetwork: false };
}

export function apiErrorFromNetwork(error: unknown): ApiError {
  const message =
    error instanceof Error
      ? error.message
      : 'No se pudo conectar con el servidor. Revisá tu conexión.';
  return { code: 'NETWORK_ERROR', message, statusCode: 0, isNetwork: true };
}

/** Human-friendly copy per known backend error code. */
const FRIENDLY_MESSAGES: Record<string, string> = {
  CARD_LUHN_INVALID: 'La tarjeta no es válida. Revisá el número e intentá de nuevo.',
  PRODUCT_NOT_FOUND: 'No encontramos el producto. Recargá la página e intentá otra vez.',
  PRODUCT_OUT_OF_STOCK: 'El producto se agotó y no podemos continuar con la compra.',
  VALIDATION_ERROR: 'Revisá los datos ingresados y volvé a intentar.',
  // fetch solo rechaza ante un fallo de red (servidor caído, CORS, offline),
  // y el mensaje crudo ("Failed to fetch") no es útil para el usuario.
  NETWORK_ERROR: 'No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo.',
};

/**
 * Resolve a user-facing message for an ApiError, preferring a friendly
 * translation of the backend code and falling back to the raw message.
 */
export function friendlyMessage(error: ApiError | null | undefined): string {
  if (!error) {
    return '';
  }
  return FRIENDLY_MESSAGES[error.code] ?? error.message;
}
