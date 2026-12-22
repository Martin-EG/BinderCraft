import type { Binder } from '@bindercraft/domain';

import type { BinderHistory } from '../types/workspace';

const HISTORY_LIMIT = 100;

type HistoryAction =
  | { readonly type: 'commit'; readonly binder: Binder }
  | { readonly type: 'undo' }
  | { readonly type: 'redo' };

export const historyReducer = (
  history: BinderHistory,
  action: HistoryAction,
): BinderHistory => {
  const { future, past, present } = history;

  if (action.type === 'commit') {
    if (action.binder === present) return history;
    return {
      past: [...past, present].slice(-HISTORY_LIMIT),
      present: action.binder,
      future: [],
    };
  }

  if (action.type === 'undo') {
    const previous = past.at(-1);
    if (!previous) return history;
    return { past: past.slice(0, -1), present: previous, future: [present, ...future] };
  }

  const [next, ...remaining] = future;
  if (!next) return history;
  return { past: [...past, present], present: next, future: remaining };
};
