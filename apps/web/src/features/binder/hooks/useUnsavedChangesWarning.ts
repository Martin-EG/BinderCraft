import { useLeaveWarning } from '@bindercraft/shared/saving';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { hasUnsavedChanges } from '../data/hasUnsavedChanges';

export const useUnsavedChangesWarning = (): void =>
  useLeaveWarning(useWorkspaceStore(({ session }) => hasUnsavedChanges(session)));
