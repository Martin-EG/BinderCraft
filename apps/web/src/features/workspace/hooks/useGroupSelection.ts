import { findFace } from '@bindercraft/domain';

import { listSelectedAddresses } from '../data/listSelectedAddresses';
import { useWorkspaceStore } from '../data/workspaceStore';
import { useWorkspaceBinder } from './useWorkspaceBinder';

export const useGroupSelection = () => {
  const { binder } = useWorkspaceBinder();
  const selection = useWorkspaceStore((state) => state.selection);
  const select = useWorkspaceStore((state) => state.select);

  const [first] = listSelectedAddresses(selection);
  const page = first ? findFace(binder, first.faceId) : null;
  const isGroup = selection?.kind === 'group';

  const startGroup = () => {
    if (!first) return;
    select({ kind: 'group', faceId: first.faceId, positions: [first.position] });
  };
  const selectPage = () => {
    if (!page) return;
    const positions = page.face.placements.map(({ position }) => position);
    select({ kind: 'group', faceId: page.face.id, positions });
  };

  return {
    count: isGroup ? selection.positions.length : 0,
    isGroup,
    page,
    selectPage,
    startGroup,
  };
};
