import { describe, expect, it } from 'vitest';

import { binderTemplates } from '@bindercraft/domain';
import { buildBinder } from '@bindercraft/domain/testing';

import { binderSchema } from './binderSchema';

const binder = buildBinder([{ front: [[0, 1, 'card']] }]);

describe('binderSchema', () => {
  it('round-trips a serialized binder', () => {
    expect(binderSchema.parse(JSON.parse(JSON.stringify(binder)))).toEqual(binder);
  });

  it('gives a default cover to a binder saved before covers could change', () => {
    const { coverCardId, hasCoverTitle, ...oldBinder } = binder;

    expect(binderSchema.parse(oldBinder)).toMatchObject({ coverCardId, hasCoverTitle });
  });

  it('accepts every binder template', () => {
    for (const { key } of binderTemplates) {
      expect(binderSchema.safeParse({ ...binder, templateKey: key }).success).toBe(true);
    }
  });

  it.each([
    [
      'swapped faces',
      { leaves: [{ ...binder.leaves[0], front: binder.leaves[0]?.back }] },
    ],
    ['no leaves', { leaves: [] }],
    ['unknown template', { templateKey: 'custom' }],
    ['unknown cover color', { coverColor: 'plaid' }],
    ['negative revision', { revision: -1 }],
  ])('rejects %s', (_, overrides) => {
    expect(binderSchema.safeParse({ ...binder, ...overrides }).success).toBe(false);
  });
});
