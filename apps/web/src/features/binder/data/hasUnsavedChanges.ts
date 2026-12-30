import type { WorkspaceSession } from '@features/workspace/types/workspace';

export const hasUnsavedChanges = (session: WorkspaceSession | null): boolean =>
  session !== null &&
  (session.history.present !== session.savedBinder || session.unconfirmed.length > 0);
