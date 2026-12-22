import type { History, HistoryAction } from './types/history';

const HISTORY_LIMIT = 100;

export const historyReducer = <Value>(
  history: History<Value>,
  action: HistoryAction<Value>,
): History<Value> => {
  const { future, past, present } = history;

  if (action.type === 'commit') {
    const { group, value } = action;
    if (value === present) return history;
    // Steps of one gesture, such as a drag, are undone together.
    const isSameStep = group !== undefined && group === history.group;
    return {
      future: [],
      group,
      past: isSameStep ? past : [...past, present].slice(-HISTORY_LIMIT),
      present: value,
    };
  }

  if (action.type === 'undo') {
    if (past.length === 0) return history;
    const [previous] = past.slice(-1) as [Value];
    return { past: past.slice(0, -1), present: previous, future: [present, ...future] };
  }

  if (future.length === 0) return history;
  const [next, ...remaining] = future as readonly [Value, ...Value[]];
  return { past: [...past, present], present: next, future: remaining };
};
