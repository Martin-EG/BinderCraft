import { describe, expect, it } from 'vitest';

import { binderKeys } from './binderKeys';

describe('binderKeys', () => {
  it('keeps detail sessions outside list invalidation', () => {
    expect(binderKeys.detail('a')).toEqual(['binder', 'a']);
    expect(binderKeys.detail('a')[0]).not.toBe(binderKeys.all[0]);
  });
});
