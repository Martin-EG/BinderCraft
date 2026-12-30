import { expect, it } from 'vitest';

import { isWaitlistEmail } from './isWaitlistEmail';

it.each([
  ['ana@example.com', true],
  [' ana+beta@mail.example.com ', true],
  ['', false],
  ['ana', false],
  ['ana@example', false],
  ['ana maria@example.com', false],
  ['ana@leo@example.com', false],
  [`${'a'.repeat(250)}@b.co`, false],
])('checks %j', (email, expected) => {
  expect(isWaitlistEmail(email)).toBe(expected);
});
