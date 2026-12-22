import { describe, expect, it } from 'vitest';

import { getPlacement } from '../binder/getPlacement';
import { buildBinder, testTemplate } from '../testing/buildBinder';
import { placeCard } from './placeCard';

const binder = buildBinder([{ front: [[0, 0, 'existing']] }]);
const occupied = { faceId: 'leaf-0-front', position: { row: 0, column: 0 } };
const empty = { faceId: 'leaf-0-front', position: { row: 1, column: 1 } };
const command = { cardId: 'new', placementId: 'placement', replace: false };

describe('placeCard', () => {
  it('fills an empty pocket without mutating the source', () => {
    const updated = placeCard(binder, testTemplate, { ...command, address: empty });

    expect(getPlacement(updated, empty)?.cardId).toBe('new');
    expect(getPlacement(binder, empty)).toBeNull();
  });

  it('allows the same card in several pockets', () => {
    const updated = placeCard(binder, testTemplate, {
      ...command,
      address: empty,
      cardId: 'existing',
    });

    expect(updated.leaves[0]?.front.placements).toHaveLength(2);
  });

  it('never overwrites silently', () => {
    expect(() =>
      placeCard(binder, testTemplate, { ...command, address: occupied }),
    ).toThrow('POCKET_OCCUPIED');
  });

  it('replaces only when requested', () => {
    const updated = placeCard(binder, testTemplate, {
      ...command,
      address: occupied,
      replace: true,
    });

    expect(updated.leaves[0]?.front.placements).toEqual([
      expect.objectContaining({ cardId: 'new' }),
    ]);
  });

  it('rejects pockets outside the template', () => {
    const address = { faceId: 'leaf-0-front', position: { row: 2, column: 0 } };

    expect(() => placeCard(binder, testTemplate, { ...command, address })).toThrow(
      'INVALID_POCKET',
    );
  });
});
