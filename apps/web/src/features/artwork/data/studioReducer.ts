import type { History } from '@bindercraft/shared/history';
import { historyReducer } from '@bindercraft/shared/history';

import type { StudioAction, StudioState } from '../types/studio';
import { applyStudioEdit } from './applyStudioEdit';
import { limitStudioHistory } from './limitStudioHistory';

export const studioReducer = (
  history: History<StudioState>,
  action: StudioAction,
): History<StudioState> => {
  if (action.type !== 'edit') return historyReducer(history, action);

  const { edit, group } = action;
  const value = applyStudioEdit(history.present, edit);
  // Choosing a layer is not a change to the design.
  if (edit.type === 'select') return { ...history, present: value };
  return limitStudioHistory(historyReducer(history, { type: 'commit', group, value }));
};
