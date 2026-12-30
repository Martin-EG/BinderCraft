import { expect, it } from 'vitest';

import { readAscii } from './readAscii';

it('reads the characters that exist in the range', () => {
  const bytes = new TextEncoder().encode('RIFF0000WEBP');

  expect(readAscii(bytes, 8, 12)).toBe('WEBP');
  expect(readAscii(bytes, 10, 20)).toBe('BP');
});
