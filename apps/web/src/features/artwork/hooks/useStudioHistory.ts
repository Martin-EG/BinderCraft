import { useCallback, useMemo, useReducer } from 'react';

import { useHistoryShortcuts } from '@bindercraft/shared/history';

import { studioReducer } from '../data/studioReducer';
import type { StudioEdit, StudioState } from '../types/studio';

export const useStudioHistory = (createInitial: () => StudioState) => {
  const [history, dispatch] = useReducer(studioReducer, null, () => ({
    future: [],
    past: [],
    present: createInitial(),
  }));
  const { future, past, present } = history;
  const redo = useCallback(() => dispatch({ type: 'redo' }), []);
  const undo = useCallback(() => dispatch({ type: 'undo' }), []);
  useHistoryShortcuts(undo, redo);

  return {
    canRedo: future.length > 0,
    canUndo: past.length > 0,
    edit: (edit: StudioEdit, group?: string) => dispatch({ type: 'edit', edit, group }),
    redo,
    retainedLayers: useMemo(
      () => [...past, present, ...future].flatMap(({ layers }) => layers),
      [future, past, present],
    ),
    state: present,
    undo,
  };
};
