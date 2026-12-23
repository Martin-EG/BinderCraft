import { expect, it } from 'vitest';

import { createShareUrl } from './createShareUrl';

it('keeps the token out of the requested address', () => {
  const url = new URL(createShareUrl('token', 'https://example.com'));

  expect(`${url.pathname}${url.search}`).toBe('/share');
  expect(url.hash).toBe('#token');
});
