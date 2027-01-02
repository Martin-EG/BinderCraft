import type { Binder } from '@bindercraft/domain';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { getPendingSave } from './pendingSave';

export const waitForSavedLeaf = async (
  binderId: string,
  leafId: string,
  faceId?: string,
): Promise<void> => {
  const hasLeaf = (binder: Binder | null): boolean =>
    binder?.leaves.some(
      ({ back, front, id }) =>
        id === leafId && (!faceId || front.id === faceId || back.id === faceId),
    ) ?? false;
  const getOpenSession = () => {
    const { session } = useWorkspaceStore.getState();
    return session?.history.present.id === binderId ? session : null;
  };
  // A failed save keeps waiting, because the person can still try again.
  const isDecided = (): boolean => {
    const session = getOpenSession();
    return (
      !session ||
      hasLeaf(session.savedBinder) ||
      !hasLeaf(session.history.present) ||
      useWorkspaceStore.getState().saveStatus === 'conflict'
    );
  };
  if (!isDecided()) {
    await new Promise<void>((resolve) => {
      const unsubscribe = useWorkspaceStore.subscribe(() => {
        if (!isDecided()) return;
        unsubscribe();
        resolve();
      });
    });
  }

  const session = getOpenSession();
  if (hasLeaf(session?.savedBinder ?? null)) return;
  // Leaving the binder closes the session while its last save is still on the way.
  const { binder, revision } = getPendingSave();
  if (!session && hasLeaf(binder) && (await revision) !== null) return;
  throw new Error('The leaf was not saved');
};
