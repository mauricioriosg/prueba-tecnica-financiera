import { test, expect } from '@playwright/test';

test('flujo completo de checkout desde la UI hasta APPROVED', async ({ page }) => {
  await page.goto('/');

  // 1) Producto (cargado desde el backend real)
  await expect(page.getByText('Producto Demo')).toBeVisible();
  await page.getByRole('button', { name: 'Continuar al checkout' }).click();

  // 2) Checkout: datos de entrega
  await expect(page.getByText('Checkout')).toBeVisible();
  await page.getByPlaceholder('Dirección').fill('Calle 123');
  await page.getByPlaceholder('Ciudad').fill('Bogotá');
  await page.getByPlaceholder('Teléfono de contacto (cliente)').fill('3001234567');
  await page.getByPlaceholder('Teléfono de entrega').fill('3007654321');

  // 3) Pay with credit card -> Modal
  await page.getByRole('button', { name: 'Pay with credit card' }).click();
  await expect(page.getByText('Datos de la tarjeta')).toBeVisible();

  await page.getByPlaceholder('Número de tarjeta').fill('4242 4242 4242 4242');
  await page.getByPlaceholder('Titular').fill('Juan Perez');
  await page.getByPlaceholder('Mes (MM)').fill('12');
  await page.getByPlaceholder('Año (YY)').fill('30');
  await page.getByPlaceholder('CVV').fill('123');
  await page.getByRole('button', { name: 'Pagar' }).click();

  // 4) El modal se cierra y el botón de resumen queda habilitado
  await expect(page.getByText('Datos de la tarjeta')).toHaveCount(0);
  const summaryBtn = page.getByRole('button', { name: 'Ir al resumen' });
  await expect(summaryBtn).toBeEnabled();
  await summaryBtn.click();

  // 5) Summary (cotización traída del backend)
  await expect(page.getByText('Summary')).toBeVisible();
  await expect(page.getByText('Total: 15000')).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar compra' }).click();

  // 6) Resultado final: pago aprobado de punta a punta
  await expect(page.getByText('Resultado final')).toBeVisible();
  await expect(page.getByText('Estado: APPROVED')).toBeVisible();
});
