import { describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { countPlacements } from './countPlacements';

describe('countPlacements', () => {
  it('counts both faces of every leaf', () => {
    const binder = buildBinder([
      { front: [[0, 0, 'a']], back: [[0, 0, 'a']] },
      { front: [[1, 1, 'b']] },
    ]);

    expect(countPlacements(binder)).toBe(3);
  });
});
