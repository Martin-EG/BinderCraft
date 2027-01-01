import { expect, it } from 'vitest';

import { formatModerationDate } from './formatModerationDate';

it('writes the date in the language of the page', () => {
  const date = '2026-12-31T12:00:00Z';

  expect(formatModerationDate('en', date)).toContain('Dec 31, 2026');
  expect(formatModerationDate('es', date)).toContain('31 dic 2026');
});
