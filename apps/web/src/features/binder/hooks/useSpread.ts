import type { PageFace } from '@bindercraft/domain';
import { getSpreads } from '@bindercraft/domain';

import { useWorkspaceStore } from '../data/workspaceStore';
import { useWorkspaceBinder } from './useWorkspaceBinder';

interface VisiblePage {
  readonly face: PageFace | null;
  readonly leafIndex: number;
}

export const useSpread = () => {
  const { binder } = useWorkspaceBinder();
  const index = useWorkspaceStore((state) => state.spreadIndex);
  const goToSpread = useWorkspaceStore((state) => state.goToSpread);
  const spreads = getSpreads(binder);
  const spread = spreads[index];
  const left: VisiblePage = { face: spread?.left ?? null, leafIndex: index - 1 };
  const right: VisiblePage = { face: spread?.right ?? null, leafIndex: index };

  return { goToSpread, index, left, right, total: spreads.length };
};
