import { useEffect } from 'react';

import type { Binder } from '@bindercraft/domain';
import { toPageIndex } from '@features/workspace/data/toPageIndex';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

export const useSharedSession = (binder: Binder): boolean => {
  const open = useWorkspaceStore((state) => state.open);
  const close = useWorkspaceStore((state) => state.close);
  const goToPage = useWorkspaceStore((state) => state.goToPage);
  const isOpen = useWorkspaceStore(
    ({ isReadOnly, session }) => isReadOnly && session?.history.present.id === binder.id,
  );

  useEffect(() => {
    const position = useWorkspaceStore.getState();
    open(binder, { isReadOnly: true });
    goToPage(toPageIndex(position));
  }, [binder, goToPage, open]);
  useEffect(() => close, [close]);

  return isOpen;
};
