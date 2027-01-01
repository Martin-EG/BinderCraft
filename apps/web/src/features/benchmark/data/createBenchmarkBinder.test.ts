import { describe, expect, it } from 'vitest';

import { listCardIds } from '@bindercraft/domain';

import { createBenchmarkBinder } from './createBenchmarkBinder';

describe('createBenchmarkBinder', () => {
  it('fills every pocket of 20 leaves with its own card', () => {
    const { binder, cards } = createBenchmarkBinder(20);

    expect(binder.leaves).toHaveLength(20);
    expect(cards).toHaveLength(360);
    expect(new Set(listCardIds(binder)).size).toBe(360);
    expect(binder.leaves[19]?.back.placements).toHaveLength(9);
  });

  it('builds the same binder every time', () => {
    expect(createBenchmarkBinder(2)).toEqual(createBenchmarkBinder(2));
  });
});
