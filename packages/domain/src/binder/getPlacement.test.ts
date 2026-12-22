import { describe, expect, it } from 'vitest';

import { buildBinder } from '../testing/buildBinder';
import { getPlacement } from './getPlacement';

const binder = buildBinder([
  { front: [[0, 0, 'front-card']], back: [[0, 0, 'back-card']] },
]);
const position = { row: 0, column: 0 };

describe('getPlacement', () => {
  it('never confuses front and back pockets', () => {
    expect(getPlacement(binder, { faceId: 'leaf-0-front', position })?.cardId).toBe(
      'front-card',
    );
    expect(getPlacement(binder, { faceId: 'leaf-0-back', position })?.cardId).toBe(
      'back-card',
    );
  });

  it('returns null for empty pockets and unknown faces', () => {
    const empty = { faceId: 'leaf-0-front', position: { row: 1, column: 1 } };

    expect(getPlacement(binder, empty)).toBeNull();
    expect(getPlacement(binder, { faceId: 'unknown', position })).toBeNull();
  });
});
