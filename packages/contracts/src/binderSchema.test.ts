import { describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { binderSchema } from './binderSchema';

const binder = buildBinder([{ front: [[0, 1, 'card']] }]);

describe('binderSchema', () => {
  it('round-trips a serialized binder', () => {
    expect(binderSchema.parse(JSON.parse(JSON.stringify(binder)))).toEqual(binder);
  });

  it.each([
    [
      'swapped faces',
      { leaves: [{ ...binder.leaves[0], front: binder.leaves[0]?.back }] },
    ],
    ['no leaves', { leaves: [] }],
    ['unknown template', { templateKey: 'custom' }],
    ['negative revision', { revision: -1 }],
  ])('rejects %s', (_, overrides) => {
    expect(binderSchema.safeParse({ ...binder, ...overrides }).success).toBe(false);
  });
});
