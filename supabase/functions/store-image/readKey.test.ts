import { expect, it } from 'vitest';

import { readKey } from './readKey';

it('prefers the new keys and accepts the older name', () => {
  const settings = { NEW: '{"default":"new"}', OLD: 'old' };

  expect(readKey(settings, 'NEW', 'OLD')).toBe('new');
  expect(readKey({ OLD: 'old' }, 'NEW', 'OLD')).toBe('old');
  expect(readKey({ ...settings, NEW: '{}' }, 'NEW', 'OLD')).toBe('old');
});

it('names the missing key', () => {
  expect(() => readKey({}, 'NEW', 'OLD')).toThrow('Missing NEW');
});
