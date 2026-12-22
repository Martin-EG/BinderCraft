import { describe, expect, it } from 'vitest';

import { createId } from './createId';

describe('createId', () => {
  it('returns distinct identifiers', () => {
    expect(createId()).not.toBe(createId());
  });
});
