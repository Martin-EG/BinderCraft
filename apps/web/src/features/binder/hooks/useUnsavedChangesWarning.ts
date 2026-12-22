import { useWorkspaceStore } from '../data/workspaceStore';
import { useLeaveWarning } from './useLeaveWarning';

export const useUnsavedChangesWarning = (): void =>
  useLeaveWarning(
    useWorkspaceStore(({ session }) => session?.history.present !== session?.savedBinder),
  );
