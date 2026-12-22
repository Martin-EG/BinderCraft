import { useEffect } from 'react';

import { useWorkspaceStore } from '../data/workspaceStore';

export const useUnsavedChangesWarning = (): void => {
  const hasUnsavedChanges = useWorkspaceStore(
    ({ session }) => session?.history.present !== session?.savedBinder,
  );

  useEffect(() => {
    if (!hasUnsavedChanges) return undefined;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [hasUnsavedChanges]);
};
