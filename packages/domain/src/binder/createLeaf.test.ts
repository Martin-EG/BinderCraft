import { describe, expect, it } from 'vitest';

import { createIdSequence } from '../testing/createIdSequence';
import { createLeaf } from './createLeaf';

describe('createLeaf', () => {
  it('creates one empty front and back face with distinct ids', () => {
    expect(createLeaf(createIdSequence())).toEqual({
      id: 'id-1',
      front: { id: 'id-2', side: 'front', placements: [] },
      back: { id: 'id-3', side: 'back', placements: [] },
    });
  });
});
