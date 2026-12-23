import { expect, it } from 'vitest';

import { createLocaleCookie } from './localeCookie';

it('keeps the language on every page for a year', () => {
  expect(createLocaleCookie('es')).toBe(
    'locale=es; Path=/; Max-Age=31536000; SameSite=Lax',
  );
});
