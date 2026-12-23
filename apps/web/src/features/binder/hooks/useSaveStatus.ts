import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { binderRepository } from '../data/binderRepository';
import { saveWorkspace } from '../data/saveWorkspace';

export const useSaveStatus = () => ({
  retry: () => saveWorkspace(binderRepository),
  status: useWorkspaceStore((state) => state.saveStatus),
});
