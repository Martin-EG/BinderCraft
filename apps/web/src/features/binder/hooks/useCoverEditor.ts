import { useState } from 'react';

import type { CoverDesign } from '@bindercraft/domain';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

export const useCoverEditor = () => {
  const execute = useWorkspaceStore((state) => state.execute);
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return {
    close,
    isOpen,
    open: () => setIsOpen(true),
    save: (cover: CoverDesign) => {
      execute({ type: 'setCover', cover });
      close();
    },
  };
};
