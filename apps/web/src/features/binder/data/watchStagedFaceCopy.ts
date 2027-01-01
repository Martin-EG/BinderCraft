import type { Binder } from '@bindercraft/domain';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { getPendingSave } from './pendingSave';

export const watchStagedFaceCopy = (
  binderId: string,
  faceId: string,
  discard: () => Promise<void>,
): void => {
  const containsCopy = ({ leaves }: Binder): boolean =>
    leaves.some(({ back, front }) => front.id === faceId || back.id === faceId);
  const discardAfterSave = async () => {
    const { binder, revision } = getPendingSave();
    if (binder?.id === binderId) await revision;
    await discard();
  };
  const finishDiscard = () => {
    void discardAfterSave().catch(() => {
      window.addEventListener('online', finishDiscard, { once: true });
    });
  };

  const check = ({
    session,
    saveStatus,
  }: ReturnType<typeof useWorkspaceStore.getState>) => {
    if (session?.savedBinder.id === binderId && containsCopy(session.savedBinder)) {
      unsubscribe();
      return;
    }
    const history = session?.history;
    const isReachable =
      history?.present.id === binderId &&
      [history.present, ...history.past, ...history.future].some(containsCopy);
    if (saveStatus !== 'conflict' && isReachable) return;
    unsubscribe();
    finishDiscard();
  };
  const unsubscribe = useWorkspaceStore.subscribe(check);
  check(useWorkspaceStore.getState());
};
