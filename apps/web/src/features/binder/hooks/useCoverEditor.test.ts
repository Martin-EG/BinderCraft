import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { useCoverEditor } from './useCoverEditor';

it('saves the cover as one undoable step and closes', () => {
  useWorkspaceStore.getState().open(buildBinder());
  const { result } = renderHook(() => useCoverEditor());
  const getBinder = () => useWorkspaceStore.getState().session?.history.present;
  act(() => result.current.open());
  expect(result.current.isOpen).toBe(true);

  act(() =>
    result.current.save({ coverCardId: null, coverColor: 'rose', hasCoverTitle: false }),
  );
  expect(result.current.isOpen).toBe(false);
  expect(getBinder()).toMatchObject({ coverColor: 'rose', hasCoverTitle: false });

  act(() => useWorkspaceStore.getState().undo());
  expect(getBinder()).toMatchObject({ coverColor: 'cobalt', hasCoverTitle: true });
});

it('keeps the history when nothing changed', () => {
  const { execute, open, undo } = useWorkspaceStore.getState();
  open(buildBinder());
  execute({ type: 'moveLeaf', leafId: 'leaf-0', toIndex: 1 });
  undo();
  const session = useWorkspaceStore.getState().session;
  const { result } = renderHook(() => useCoverEditor());

  act(() =>
    result.current.save({ coverCardId: null, coverColor: 'cobalt', hasCoverTitle: true }),
  );

  expect(useWorkspaceStore.getState().session?.history).toEqual(session?.history);
  expect(session?.history.future).toHaveLength(1);
});
