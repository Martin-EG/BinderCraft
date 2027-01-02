import { describe, expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';

import { artworkFace } from '../testing/artworkFixture';
import { createPageLayout } from './createPageLayout';

const insert = (row: number, column: number) => ({
  fileName: `${row}-${column}.png`,
  position: { row, column },
});

describe('createPageLayout', () => {
  it('numbers every pocket and keeps cards out of the inserts', () => {
    const { pockets, sizeMm } = createPageLayout(testTemplate.geometry, artworkFace, [
      insert(0, 1),
      insert(1, 0),
    ]);

    expect(sizeMm).toEqual({ width: 164, height: 198 });
    expect(
      pockets.map(({ fileName, pocket, status }) => [pocket, status, fileName]),
    ).toEqual([
      [1, 'unused', null],
      [2, 'insert', '0-1.png'],
      [3, 'reserved', '1-0.png'],
      [4, 'unused', null],
    ]);
    expect(pockets[1]?.areaMm).toEqual({ x: 92, y: 6, width: 66, height: 91 });
  });

  it('mirrors the binding margin on the back of a leaf', () => {
    const back = { ...artworkFace, side: 'back' as const };
    const { pockets } = createPageLayout(testTemplate.geometry, back, []);

    expect(pockets[0]?.areaMm.x).toBe(testTemplate.geometry.margin.right);
  });
});
