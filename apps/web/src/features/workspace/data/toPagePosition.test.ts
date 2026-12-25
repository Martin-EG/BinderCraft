import { describe, expect, it } from 'vitest';

import { getSpreads } from '@bindercraft/domain';
import { buildBinder } from '@bindercraft/domain/testing';

import { toPageIndex } from './toPageIndex';
import { toPagePosition } from './toPagePosition';

describe('toPagePosition', () => {
  it('reads every front and back in the order of the real binder', () => {
    const spreads = getSpreads(buildBinder([{}, {}]));
    const faceIds = [0, 1, 2, 3].map((pageIndex) => {
      const { side, spreadIndex } = toPagePosition(pageIndex);
      return spreads[spreadIndex]?.[side]?.id;
    });

    expect(faceIds).toEqual([
      'leaf-0-front',
      'leaf-0-back',
      'leaf-1-front',
      'leaf-1-back',
    ]);
  });

  it('is the inverse of the page index', () => {
    const indexes = [0, 1, 2, 3, 38, 39];
    expect(indexes.map((index) => toPageIndex(toPagePosition(index)))).toEqual(indexes);
  });
});
