import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { binderRepository } from '../data/binderRepository';
import { hasUnsavedChanges } from '../data/hasUnsavedChanges';
import { saveWorkspace } from '../data/saveWorkspace';

export const useSaveStatus = () => {
  const status = useWorkspaceStore((state) => state.saveStatus);
  const isPending = useWorkspaceStore(({ session }) => hasUnsavedChanges(session));
  // An edit made during a save is still on its way when that save ends.
  const shownStatus = status === 'saved' && isPending ? 'saving' : status;

  return { retry: () => saveWorkspace(binderRepository), status: shownStatus };
};
