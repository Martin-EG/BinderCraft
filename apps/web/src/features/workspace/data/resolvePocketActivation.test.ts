import { describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import type { PlacementSource } from '../types/workspace';
import { resolvePocketActivation } from './resolvePocketActivation';

const binder = buildBinder([
  {
    front: [
      [0, 0, 'a'],
      [0, 1, 'b'],
    ],
  },
]);
const createAddress = (row: number, column: number) => ({
  faceId: 'leaf-0-front',
  position: { row, column },
});
const pocketA = createAddress(0, 0);
const pocketB = createAddress(0, 1);
const empty = createAddress(1, 0);
const activate = (source: PlacementSource | null, address: typeof pocketA) =>
  resolvePocketActivation(binder, source, address, () => 'new');

describe('resolvePocketActivation', () => {
  it('selects occupied pockets and targets empty ones without a source', () => {
    expect(activate(null, pocketA)).toEqual({
      type: 'select',
      source: { kind: 'pocket', address: pocketA },
    });
    expect(activate(null, empty)).toEqual({ type: 'target' });
  });

  it('places into an empty pocket and asks before replacing', () => {
    const source = { kind: 'card', cardId: 'c' } as const;

    expect(activate(source, empty)).toMatchObject({
      type: 'execute',
      command: { type: 'placeCard', placementId: 'new', replace: false },
    });
    expect(activate(source, pocketA)).toMatchObject({
      type: 'conflict',
      conflict: { kind: 'replace', incomingCardId: 'c', currentCardId: 'a' },
    });
  });

  it('moves into an empty pocket and asks before swapping', () => {
    const source = { kind: 'pocket', address: pocketA } as const;

    expect(activate(source, empty)).toMatchObject({
      type: 'execute',
      command: { type: 'movePlacement', from: pocketA, to: empty, swap: false },
    });
    expect(activate(source, pocketB)).toMatchObject({
      type: 'conflict',
      conflict: { kind: 'swap', incomingCardId: 'a', currentCardId: 'b' },
    });
  });

  it('hands a group over', () => {
    const source = {
      kind: 'group',
      faceId: 'leaf-0-front',
      positions: [pocketA.position, pocketB.position],
    } as const;

    expect(activate(source, empty)).toMatchObject({
      type: 'execute',
      command: { type: 'movePlacements' },
    });
  });

  it('clears a repeated or stale pocket selection', () => {
    expect(activate({ kind: 'pocket', address: pocketA }, pocketA)).toEqual({
      type: 'clear',
    });
    expect(activate({ kind: 'pocket', address: empty }, pocketB)).toEqual({
      type: 'clear',
    });
  });
});
