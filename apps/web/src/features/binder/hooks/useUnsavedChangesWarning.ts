import { useLeaveWarning } from '@bindercraft/shared/saving';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

export const useUnsavedChangesWarning = (): void =>
  useLeaveWarning(
    useWorkspaceStore(({ session }) => session?.history.present !== session?.savedBinder),
  );
