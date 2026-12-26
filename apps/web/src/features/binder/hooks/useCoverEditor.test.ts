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
