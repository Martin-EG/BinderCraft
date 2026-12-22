import { binderRepository } from '../data/binderRepository';
import { saveWorkspace } from '../data/saveWorkspace';
import { useWorkspaceStore } from '../data/workspaceStore';

export const useSaveStatus = () => ({
  retry: () => saveWorkspace(binderRepository),
  status: useWorkspaceStore((state) => state.saveStatus),
});
