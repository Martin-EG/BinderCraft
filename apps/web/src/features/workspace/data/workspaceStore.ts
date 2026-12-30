import { create } from 'zustand';

import { applyBinderCommand, getPlacement, getTemplate } from '@bindercraft/domain';
import { historyReducer } from '@bindercraft/shared/history';
import { createId } from '@bindercraft/shared/identity';

import type { BinderHistory, WorkspaceState } from '../types/workspace';
import { clampPosition } from './clampPosition';
import { resolvePocketActivation } from './resolvePocketActivation';
import { toPagePosition } from './toPagePosition';

const closedPicker = {
  isPickerOpen: false,
  isReplacing: false,
  pickerAddress: null,
} as const;

const closedState = {
  ...closedPicker,
  session: null,
  saveStatus: 'saved',
  selection: null,
  conflict: null,
  spreadIndex: 0,
  side: 'right',
  isReadOnly: false,
} as const;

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
    ...clampPosition(state, history.present),
  };
};

export const useWorkspaceStore = create<WorkspaceState>()((set, get) => ({
  ...closedState,
  view: 'flat',
  hasViewFailed: false,
  open: (binder, { isReadOnly = false } = {}) =>
    set({
      ...closedState,
      isReadOnly,
      session: {
        history: { past: [], present: binder, future: [] },
        revision: binder.revision,
        savedBinder: binder,
        failedBinder: null,
        unconfirmed: [],
      },
    }),
  close: () => set({ ...closedState, view: 'flat', hasViewFailed: false }),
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
  select: (selection) => set(selection ? { selection, ...closedPicker } : { selection }),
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
    if (activation.type === 'select') get().select(activation.source);
    if (activation.type === 'target') get().openPicker(address);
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
    set(({ session, side, spreadIndex }) => {
      if (!session) return {};
      const enteredSide = index > spreadIndex ? 'left' : 'right';
      return clampPosition(
        { side: index === spreadIndex ? side : enteredSide, spreadIndex: index },
        session.history.present,
      );
    }),
  goToPage: (index) =>
    set(({ session }) =>
      session ? clampPosition(toPagePosition(index), session.history.present) : {},
    ),
  setView: (view, hasViewFailed = false) => set({ hasViewFailed, view }),
  openPicker: (pickerAddress, { isReplacing = false } = {}) =>
    set({ isPickerOpen: true, isReplacing, pickerAddress, selection: null }),
  closePicker: () => set(closedPicker),
}));
