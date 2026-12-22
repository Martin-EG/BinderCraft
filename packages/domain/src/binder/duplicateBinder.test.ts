import { describe, expect, it } from 'vitest';

import { buildBinder } from '../testing/buildBinder';
import { createIdSequence } from '../testing/createIdSequence';
import { duplicateBinder } from './duplicateBinder';

describe('duplicateBinder', () => {
  it('copies placements under independent identities', () => {
    const source = buildBinder([{ front: [[0, 1, 'card-a']] }]);
    const copy = duplicateBinder(source, 'Copy', createIdSequence('copy'));
    const [placement] = copy.leaves[0]?.front.placements ?? [];

    expect(copy).toMatchObject({ name: 'Copy', revision: 0 });
    expect(placement).toMatchObject({
      cardId: 'card-a',
      position: { row: 0, column: 1 },
    });
    expect(copy.id).not.toBe(source.id);
    expect(copy.leaves[0]?.id).not.toBe(source.leaves[0]?.id);
    expect(copy.leaves[0]?.front.id).not.toBe(source.leaves[0]?.front.id);
    expect(placement?.id).not.toBe(source.leaves[0]?.front.placements[0]?.id);
  });
});
