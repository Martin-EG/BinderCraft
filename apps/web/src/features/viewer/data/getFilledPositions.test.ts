import { expect, it } from 'vitest';

import { buildBinder, testTemplate } from '@bindercraft/domain/testing';

import { getFilledPositions } from './getFilledPositions';

it('lists each pocket with a card or artwork once', () => {
  const face = buildBinder([{ front: [[0, 1, 'card']] }]).leaves[0]?.front;
  if (!face) throw new Error('Expected a face');
  const region = [
    { row: 0, column: 1 },
    { row: 1, column: 1 },
  ];

  expect(getFilledPositions(face, testTemplate.geometry, [region])).toEqual(region);
});
