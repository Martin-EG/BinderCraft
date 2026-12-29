import { expect, it } from 'vitest';

import { buildBinder } from '../testing/buildBinder';
import { createIdSequence } from '../testing/createIdSequence';
import { duplicateLeaf } from './duplicateLeaf';

it('copies both faces under independent identities', () => {
  const [source] = buildBinder([
    { front: [[0, 1, 'card-a']], back: [[1, 0, 'card-b']] },
  ]).leaves;
  if (!source) throw new Error('Expected a leaf');
  const copy = duplicateLeaf(source, createIdSequence('copy'));

  expect(copy).toMatchObject({
    front: {
      side: 'front',
      placements: [{ cardId: 'card-a', position: { row: 0, column: 1 } }],
    },
    back: {
      side: 'back',
      placements: [{ cardId: 'card-b', position: { row: 1, column: 0 } }],
    },
  });
  const listIds = ({ back, front, id }: typeof source) => [
    id,
    ...[front, back].flatMap((face) => [face.id, ...face.placements.map((p) => p.id)]),
  ];
  expect(new Set([...listIds(source), ...listIds(copy)]).size).toBe(10);
});
