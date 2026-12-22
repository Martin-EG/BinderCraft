import { describe, expect, it } from 'vitest';

import { getFaceSize, getPocketRect } from '@bindercraft/geometry';

import { getTemplate } from '../templates/getTemplate';
import { getFaceGeometry } from './getFaceGeometry';

const { geometry } = getTemplate('standard-9', 1);
const back = getFaceGeometry(geometry, 'back');

describe('getFaceGeometry', () => {
  it('keeps the front geometry unchanged', () => {
    expect(getFaceGeometry(geometry, 'front')).toBe(geometry);
  });

  it('places the binding margin on the right of the back face', () => {
    expect(back.margin.right).toBe(geometry.margin.left);
    expect(getFaceSize(back)).toEqual(getFaceSize(geometry));
  });

  it.each([0, 1, 2])('aligns front column %d with its mirrored back pocket', (column) => {
    const frontRect = getPocketRect(geometry, { row: 0, column });
    const backRect = getPocketRect(back, { row: 0, column: 2 - column });

    expect(backRect.x).toBe(getFaceSize(geometry).width - frontRect.x - frontRect.width);
  });
});
