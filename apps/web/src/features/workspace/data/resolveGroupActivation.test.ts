import { describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { resolveGroupActivation } from './resolveGroupActivation';

const binder = buildBinder([
  {
    front: [
      [0, 0, 'a'],
      [0, 1, 'b'],
      [1, 0, 'c'],
    ],
    back: [[0, 1, 'd']],
  },
]);
const at = (row: number, column: number) => ({ row, column });
const front = (row: number, column: number) => ({
  faceId: 'leaf-0-front',
  position: at(row, column),
});
const back = (row: number, column: number) => ({
  faceId: 'leaf-0-back',
  position: at(row, column),
});
const createGroup = (...positions: ReturnType<typeof at>[]) =>
  ({ kind: 'group', faceId: 'leaf-0-front', positions }) as const;

describe('resolveGroupActivation', () => {
  it('adds and removes cards of the same page', () => {
    expect(resolveGroupActivation(binder, createGroup(at(0, 0)), front(0, 1))).toEqual({
      type: 'select',
      source: createGroup(at(0, 0), at(0, 1)),
    });
    expect(
      resolveGroupActivation(binder, createGroup(at(0, 0), at(0, 1)), front(0, 0)),
    ).toEqual({ type: 'select', source: createGroup(at(0, 1)) });
    expect(resolveGroupActivation(binder, createGroup(at(0, 0)), front(0, 0))).toEqual({
      type: 'clear',
    });
  });

  it('moves the group to free pockets of another page', () => {
    const group = createGroup(at(0, 0), at(0, 1));
    expect(resolveGroupActivation(binder, group, back(1, 0))).toEqual({
      type: 'execute',
      command: {
        type: 'movePlacements',
        moves: [
          { from: front(0, 0), to: back(1, 0) },
          { from: front(0, 1), to: back(1, 1) },
        ],
        swap: false,
      },
    });
  });

  it('asks before other cards give up their pockets', () => {
    const group = createGroup(at(0, 0), at(0, 1));
    expect(resolveGroupActivation(binder, group, back(0, 1))).toMatchObject({
      type: 'conflict',
      conflict: {
        kind: 'group',
        command: { swap: true },
        displacedCount: 1,
        movedCount: 2,
      },
    });
  });

  it('moves within the page over its own pockets', () => {
    const group = createGroup(at(0, 1));
    expect(resolveGroupActivation(binder, group, front(1, 1))).toMatchObject({
      type: 'execute',
      command: { moves: [{ from: front(0, 1), to: front(1, 1) }] },
    });
  });

  it('keeps the selection when the group has no room to move', () => {
    const group = createGroup(at(0, 1), at(1, 0));
    expect(resolveGroupActivation(binder, group, front(1, 1))).toEqual({
      type: 'select',
      source: group,
    });
  });
});
