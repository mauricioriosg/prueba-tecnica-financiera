import { test, expect } from '@playwright/test';

/**
 * Error-path coverage for the checkout UI.
 *
 * Requires the full stack up (`docker-compose up -d`): backend + Postgres.
 * The backend falls back to `FakePaymentGateway` (PAYMENT_API_URL is empty in
 * docker), whose deterministic cards drive every outcome:
 *   - 4242 4242 4242 4242 -> APPROVED   (happy path, see checkout.spec.ts)
 *   - 4111 1111 1111 1111 -> DECLINED   (HTTP 200, status DECLINED)
 *   - 5555 5555 5555 4444 -> ERROR      (HTTP 200, status ERROR)
 *   - 1234 5678 9012 3456 -> bloqueada por validación client-side (Luhn inválido)
 */
test.describe('checkout — manejo de errores', () => {
  async function fillDelivery(page: import('@playwright/test').Page) {
    await page.getByPlaceholder('Dirección').fill('Calle 123');
    await page.getByPlaceholder('Ciudad').fill('Bogotá');
    await page.getByPlaceholder('Teléfono de contacto (cliente)').fill('3001234567');
    await page.getByPlaceholder('Teléfono de entrega').fill('3007654321');
  }

  async function fillCard(page: import('@playwright/test').Page, cardNumber: string) {
    await page.getByRole('button', { name: 'Pay with credit card' }).click();
    await expect(page.getByText('Datos de la tarjeta')).toBeVisible();
    await page.getByPlaceholder('Número de tarjeta').fill(cardNumber);
    await page.getByPlaceholder('Titular').fill('Juan Perez');
    await page.getByPlaceholder('Mes (MM)').fill('12');
    await page.getByPlaceholder('Año (YY)').fill('30');
    await page.getByPlaceholder('CVV').fill('123');
    await page.getByRole('button', { name: 'Pagar' }).click();
    await expect(page.getByText('Datos de la tarjeta')).toHaveCount(0);
  }

  test('tarjeta con Luhn inválido es bloqueada por la validación client-side', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByText('Producto Demo')).toBeVisible();
    await page.getByRole('button', { name: 'Continuar al checkout' }).click();

    await expect(page.getByText('Checkout')).toBeVisible();
    await fillDelivery(page);

    // 1234 5678 9012 3456 no pasa Luhn: el cliente debe bloquearla antes de enviar.
    await page.getByRole('button', { name: 'Pay with credit card' }).click();
    await expect(page.getByText('Datos de la tarjeta')).toBeVisible();
    await page.getByPlaceholder('Número de tarjeta').fill('1234 5678 9012 3456');
    await page.getByPlaceholder('Titular').fill('Juan Perez');
    await page.getByPlaceholder('Mes (MM)').fill('12');
    await page.getByPlaceholder('Año (YY)').fill('30');
    await page.getByPlaceholder('CVV').fill('123');
    await page.getByRole('button', { name: 'Pagar' }).click();

    // El modal NO se cierra y muestra el error de validación.
    await expect(page.getByText('Datos de la tarjeta')).toBeVisible();
    await expect(page.getByText('La tarjeta no es válida')).toBeVisible();
    // Y no se habilita el paso al resumen.
    await expect(page.getByRole('button', { name: 'Ir al resumen' })).toBeDisabled();
  });

  test('pago rechazado (DECLINED) se refleja en la pantalla final', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByText('Producto Demo')).toBeVisible();
    await page.getByRole('button', { name: 'Continuar al checkout' }).click();

    await expect(page.getByText('Checkout')).toBeVisible();
    await fillDelivery(page);

    await fillCard(page, '4111 1111 1111 1111');

    await page.getByRole('button', { name: 'Ir al resumen' }).click();
    await expect(page.getByText('Summary')).toBeVisible();
    await page.getByRole('button', { name: 'Confirmar compra' }).click();

    await expect(page.getByText('Resultado final')).toBeVisible();
    await expect(page.getByText('Estado: DECLINED')).toBeVisible();
    await expect(page.getByRole('alert')).toBeVisible();
  });

  test('pago con error (ERROR) se refleja en la pantalla final', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByText('Producto Demo')).toBeVisible();
    await page.getByRole('button', { name: 'Continuar al checkout' }).click();

    await expect(page.getByText('Checkout')).toBeVisible();
    await fillDelivery(page);

    await fillCard(page, '5555 5555 5555 4444');

    await page.getByRole('button', { name: 'Ir al resumen' }).click();
    await expect(page.getByText('Summary')).toBeVisible();
    await page.getByRole('button', { name: 'Confirmar compra' }).click();

    await expect(page.getByText('Resultado final')).toBeVisible();
    await expect(page.getByText('Estado: ERROR')).toBeVisible();
    await expect(page.getByRole('alert')).toBeVisible();
  });

  test('producto sin stock (PRODUCT_OUT_OF_STOCK) muestra alerta en el resumen', async ({ page }) => {
    // Interceptamos el POST de checkout y respondemos 409 tal como lo haría el
    // backend si el stock fuera 0. NO vaciamos el stock real: rompería el happy
    // path y dejaría estado compartido entre corridas (Postgres persiste).
    await page.route('**/api/checkout', (route) =>
      route.fulfill({
        status: 409,
        contentType: 'application/json',
        body: JSON.stringify({ code: 'PRODUCT_OUT_OF_STOCK', message: 'Product without stock' }),
      }),
    );

    await page.goto('/');

    await expect(page.getByText('Producto Demo')).toBeVisible();
    await page.getByRole('button', { name: 'Continuar al checkout' }).click();

    await expect(page.getByText('Checkout')).toBeVisible();
    await fillDelivery(page);

    // La cotización (/api/checkout/quote) sigue siendo real; solo mockeamos el
    // POST final de checkout para forzar el 409.
    await fillCard(page, '4242 4242 4242 4242');

    await page.getByRole('button', { name: 'Ir al resumen' }).click();
    await expect(page.getByText('Summary')).toBeVisible();

    await page.getByRole('button', { name: 'Confirmar compra' }).click();

    // El error del backend se muestra como alerta y NO avanza a la pantalla final.
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(
      page.getByText('El producto se agotó y no podemos continuar con la compra.'),
    ).toBeVisible();
    await expect(page.getByText('Resultado final')).toHaveCount(0);
  });

  test('error de red (NETWORK_ERROR) se muestra en la página de producto', async ({ page }) => {
    // Abortamos la petición del producto: fetch rechaza y el modelo lo traduce
    // a NETWORK_ERROR, que debe verse como un mensaje en español, no "Failed to fetch".
    await page.route('**/api/products/**', (route) => route.abort());

    await page.goto('/');

    await expect(page.getByRole('alert')).toBeVisible();
    await expect(
      page.getByText('No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo.'),
    ).toBeVisible();
  });
});
