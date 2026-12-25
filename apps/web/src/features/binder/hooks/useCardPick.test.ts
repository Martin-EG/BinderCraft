import { act } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderFeatureHook } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { useCardPick } from './useCardPick';
import { usePickerTarget } from './usePickerTarget';

const getStore = () => useWorkspaceStore.getState();
const getCards = () =>
  getStore().session?.history.present.leaves[0]?.front.placements.map(
    ({ cardId, position }) => `${cardId} ${position.row}-${position.column}`,
  );
const renderPick = () =>
  renderFeatureHook(() => ({ pick: useCardPick(), target: usePickerTarget().target }))
    .result;

beforeEach(() => {
  localStorage.clear();
  getStore().close();
  getStore().open(buildBinder([{}]));
});

describe('useCardPick', () => {
  it('selects a card when no pocket is waiting for one', () => {
    const picker = renderPick();
    act(() => picker.current.pick('a'));

    expect(getStore().selection).toEqual({ kind: 'card', cardId: 'a' });
    expect(getCards()).toEqual([]);
  });

  it('fills one pocket after another and goes back with undo', () => {
    const picker = renderPick();
    act(() =>
      getStore().activatePocket({
        faceId: 'leaf-0-front',
        position: { row: 0, column: 1 },
      }),
    );
    act(() => picker.current.pick('a'));
    act(() => picker.current.pick('b'));
    expect(getCards()).toEqual(['a 0-1', 'b 1-0']);
    expect(picker.current.target?.position).toEqual({ row: 1, column: 1 });

    act(() => getStore().undo());
    expect(getCards()).toEqual(['a 0-1']);
    expect(picker.current.target?.position).toEqual({ row: 1, column: 0 });
  });
});
