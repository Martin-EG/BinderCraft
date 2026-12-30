import AxeBuilder from '@axe-core/playwright';
import type { Response } from '@playwright/test';
import { expect, test } from '@playwright/test';

import { isPhone } from './support/isPhone';
import { mockCatalog } from './support/mockCatalog';
import { createAccount, password } from './support/test';

const isAccountUpdate = (response: Response): boolean =>
  response.url().endsWith('/auth/v1/user') && response.request().method() === 'PUT';

test.use({ locale: 'es-MX' });

test('follows the browser language on every screen', async ({ page }) => {
  await mockCatalog(page);
  await page.goto('/login');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await page.getByLabel('Correo electrónico').fill(await createAccount());
  await page.getByLabel('Contraseña').fill(password);
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await page.getByRole('link', { name: 'Crear carpeta' }).click();
  await page.getByRole('textbox', { name: 'Nombre de la carpeta' }).fill('Favoritas');
  await page.getByRole('radio', { name: /^Compacta 4/ }).check();
  await page.getByRole('button', { name: 'Crear carpeta' }).click();

  await expect(page.getByRole('button', { name: 'Bolsillo 1, vacío' })).toBeVisible();
  await expect(page.getByText('Guardado', { exact: true })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  if (isPhone(page))
    await page.getByRole('button', { name: 'Opciones de la página' }).click();
  await page.getByRole('link', { name: 'Diseñar arte' }).first().click();
  await expect(page.getByRole('heading', { name: 'Arte entre bolsillos' })).toBeVisible();
});

test('switches language without a reload and remembers it', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Correo electrónico').fill('persona@example.com');
  await page.getByRole('button', { name: 'EN: view in English' }).click();

  await expect(page.getByLabel('Email')).toHaveValue('persona@example.com');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});

test('remembers the language on the account of a signed-in person', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Correo electrónico').fill(await createAccount());
  await page.getByLabel('Contraseña').fill(password);
  const savedAtSignIn = page.waitForResponse(isAccountUpdate);
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(page.getByRole('link', { name: 'Crear carpeta' })).toBeVisible();
  expect((await savedAtSignIn).request().postDataJSON()).toMatchObject({
    data: { locale: 'es' },
  });
  const saved = page.waitForResponse(isAccountUpdate);
  await page.getByRole('button', { name: 'EN: view in English' }).click();

  expect(await (await saved).json()).toMatchObject({ user_metadata: { locale: 'en' } });
  await expect(page.getByRole('link', { name: 'Create binder' })).toBeVisible();
});

test('keeps the language that the account already has', async ({ page }) => {
  const updates: Response[] = [];
  page.on('response', (response) => {
    if (isAccountUpdate(response)) updates.push(response);
  });
  await page.goto('/login');
  await page
    .getByLabel('Correo electrónico')
    .fill(await createAccount({ data: { locale: 'en' } }));
  await page.getByLabel('Contraseña').fill(password);
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();

  await expect(page.getByRole('link', { name: 'Crear carpeta' })).toBeVisible();
  expect(updates).toEqual([]);
});
