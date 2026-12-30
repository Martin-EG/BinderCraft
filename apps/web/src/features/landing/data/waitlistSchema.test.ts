import { expect, it } from 'vitest';

import { waitlistSchema } from './waitlistSchema';

const entry = { email: ' ana@example.com ', locale: 'es', trap: '' };

it('accepts an entry without the spaces around the email', () => {
  expect(waitlistSchema.parse(entry)).toEqual({ ...entry, email: 'ana@example.com' });
});

it.each([{ email: 'ana' }, { locale: 'fr' }, { trap: undefined }])(
  'refuses %j',
  (change) => {
    expect(waitlistSchema.safeParse({ ...entry, ...change }).success).toBe(false);
  },
);
