import { expect, it, vi } from 'vitest';

import { readLocale } from './readLocale';

const saved = vi.hoisted(() => ({ locale: undefined as string | undefined }));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: () => (saved.locale ? { value: saved.locale } : undefined),
  }),
  headers: async () => new Headers({ 'accept-language': 'es-MX,en;q=0.8' }),
}));

it('prefers the saved language over the one of the browser', async () => {
  expect(await readLocale()).toBe('es');
  saved.locale = 'en';
  expect(await readLocale()).toBe('en');
});
