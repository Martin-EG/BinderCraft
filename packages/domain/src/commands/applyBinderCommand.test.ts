import { describe, expect, it } from 'vitest';

import { createLeaf } from '../binder/createLeaf';
import { getPlacement } from '../binder/getPlacement';
import { buildBinder, testTemplate } from '../testing/buildBinder';
import { createIdSequence } from '../testing/createIdSequence';
import type { Binder } from '../types/binder';
import type { BinderCommand } from '../types/command';
import { applyBinderCommand } from './applyBinderCommand';

const from = { faceId: 'leaf-0-front', position: { row: 0, column: 0 } };
const to = { faceId: 'leaf-0-front', position: { row: 0, column: 1 } };

describe('applyBinderCommand', () => {
  it('replays a sequence of commands', () => {
    const commands: BinderCommand[] = [
      { type: 'addLeaf', leaf: createLeaf(createIdSequence('new')), toIndex: 0 },
      {
        type: 'placeCard',
        address: from,
        cardId: 'a',
        placementId: 'p',
        replace: false,
      },
      { type: 'movePlacement', from, to, swap: false },
      { type: 'movePlacements', moves: [{ from: to, to: from }], swap: false },
      { type: 'movePlacements', moves: [{ from, to }], swap: false },
      { type: 'moveLeaf', leafId: 'leaf-0', toIndex: 1 },
      { type: 'removeLeaf', leafId: 'leaf-1', discardContent: false },
      {
        type: 'setCover',
        cover: { coverCardId: 'a', coverColor: 'teal', hasCoverTitle: false },
      },
    ];
    const updated = commands.reduce<Binder>(
      (binder, command) => applyBinderCommand(binder, testTemplate, command),
      buildBinder(),
    );

    expect(updated.leaves.map(({ id }) => id)).toEqual(['new-1', 'leaf-0']);
    expect(getPlacement(updated, to)?.cardId).toBe('a');
    expect(updated).toMatchObject({ coverCardId: 'a', coverColor: 'teal' });
    expect(
      getPlacement(
        applyBinderCommand(updated, testTemplate, {
          type: 'removePlacement',
          address: to,
        }),
        to,
      ),
    ).toBeNull();
  });
});
