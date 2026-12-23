import { create } from 'zustand';

import type { Binder } from '@bindercraft/domain';
import { applyBinderCommand, getPlacement, getTemplate } from '@bindercraft/domain';
import { historyReducer } from '@bindercraft/shared/history';
import { createId } from '@bindercraft/shared/identity';

import type { BinderHistory, WorkspaceState } from '../types/workspace';
import { resolvePocketActivation } from './resolvePocketActivation';

const closedState = {
  session: null,
  saveStatus: 'saved',
  selection: null,
  conflict: null,
  spreadIndex: 0,
  isReadOnly: false,
} as const;

const clampSpread = (index: number, binder: Binder): number =>
  Math.max(0, Math.min(index, binder.leaves.length));

const applyHistory = (
  state: WorkspaceState,
  update: (history: BinderHistory) => BinderHistory,
): Partial<WorkspaceState> => {
  if (!state.session || state.isReadOnly) return {};
  const history = update(state.session.history);
  return {
    session: { ...state.session, history },
    selection: null,
    conflict: null,
    spreadIndex: clampSpread(state.spreadIndex, history.present),
  };
};

export const useWorkspaceStore = create<WorkspaceState>()((set, get) => ({
  ...closedState,
  open: (binder, { isReadOnly = false } = {}) =>
    set({
      ...closedState,
      isReadOnly,
      session: {
        history: { past: [], present: binder, future: [] },
        revision: binder.revision,
        savedBinder: binder,
        failedBinder: null,
      },
    }),
  close: () => set(closedState),
  execute: (command) =>
    set((state) =>
      applyHistory(state, (history) => {
        const { present } = history;
        const template = getTemplate(present.templateKey, present.templateVersion);
        const value = applyBinderCommand(present, template, command);
        return historyReducer(history, { type: 'commit', value });
      }),
    ),
  undo: () =>
    set((state) =>
      applyHistory(state, (history) => historyReducer(history, { type: 'undo' })),
    ),
  redo: () =>
    set((state) =>
      applyHistory(state, (history) => historyReducer(history, { type: 'redo' })),
    ),
  select: (selection) => set({ selection }),
  activatePocket: (address) => {
    const { execute, isReadOnly, selection, session } = get();
    if (!session) return;
    if (isReadOnly) {
      const isFilled = getPlacement(session.history.present, address) !== null;
      set({ selection: isFilled ? { kind: 'pocket', address } : null });
      return;
    }
    const activation = resolvePocketActivation(
      session.history.present,
      selection,
      address,
      createId,
    );
    if (activation.type === 'select') set({ selection: activation.source });
    if (activation.type === 'clear') set({ selection: null });
    if (activation.type === 'conflict') set({ conflict: activation.conflict });
    if (activation.type === 'execute') execute(activation.command);
  },
  confirmConflict: () => {
    const { conflict, execute } = get();
    if (conflict) execute(conflict.command);
  },
  cancelConflict: () => set({ conflict: null }),
  goToSpread: (index) =>
    set(({ session }) =>
      session ? { spreadIndex: clampSpread(index, session.history.present) } : {},
    ),
}));
