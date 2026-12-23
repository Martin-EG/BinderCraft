import { useEffect } from 'react';

import type { Binder } from '@bindercraft/domain';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

export const useSharedSession = (binder: Binder): boolean => {
  const open = useWorkspaceStore((state) => state.open);
  const close = useWorkspaceStore((state) => state.close);
  const goToSpread = useWorkspaceStore((state) => state.goToSpread);
  const isOpen = useWorkspaceStore(
    ({ isReadOnly, session }) => isReadOnly && session?.history.present.id === binder.id,
  );

  useEffect(() => {
    const { spreadIndex } = useWorkspaceStore.getState();
    open(binder, { isReadOnly: true });
    goToSpread(spreadIndex);
  }, [binder, goToSpread, open]);
  useEffect(() => close, [close]);

  return isOpen;
};
