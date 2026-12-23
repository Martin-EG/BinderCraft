import { useEffect } from 'react';

import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { binderRepository } from '../data/binderRepository';
import { saveWorkspace } from '../data/saveWorkspace';

export const useAutosave = (): void => {
  const saveStatus = useWorkspaceStore((state) => state.saveStatus);
  const shouldSave = useWorkspaceStore(({ session }) => {
    const present = session?.history.present;
    return present !== session?.savedBinder && present !== session?.failedBinder;
  });
  const isBlocked = saveStatus === 'saving' || saveStatus === 'conflict';

  useEffect(() => {
    if (shouldSave && !isBlocked) void saveWorkspace(binderRepository);
  }, [isBlocked, shouldSave]);
};
