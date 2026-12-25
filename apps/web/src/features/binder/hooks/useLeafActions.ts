import { createLeaf, hasLeafContent } from '@bindercraft/domain';
import { createId } from '@bindercraft/shared/identity';
import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
import { toPageIndex } from '@features/workspace/data/toPageIndex';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';

export const useLeafActions = () => {
  const { binder, template } = useWorkspaceBinder();
  const execute = useWorkspaceStore((state) => state.execute);
  const side = useWorkspaceStore((state) => state.side);
  const goToPage = useWorkspaceStore((state) => state.goToPage);
  const spreadIndex = useWorkspaceStore((state) => state.spreadIndex);
  const { getArtworks } = useBinderArtwork(binder.id);
  const { leaves } = binder;

  const addLeaf = () => {
    execute({ type: 'addLeaf', leaf: createLeaf(createId) });
    goToPage(leaves.length * 2);
  };

  const moveLeaf = (index: number, offset: -1 | 1) => {
    const leaf = leaves[index];
    if (!leaf) return;
    execute({ type: 'moveLeaf', leafId: leaf.id, toIndex: index + offset });
    goToPage(toPageIndex({ side, spreadIndex: spreadIndex + offset }));
  };

  const removeLeaf = (index: number) => {
    const leaf = leaves[index];
    if (leaf) execute({ type: 'removeLeaf', leafId: leaf.id, discardContent: true });
  };

  const hasContent = (index: number): boolean => {
    const leaf = leaves[index];
    if (!leaf) return false;
    const hasArtwork = [leaf.front, leaf.back].some(
      ({ id }) => getArtworks(id).length > 0,
    );
    return hasArtwork || hasLeafContent(leaf);
  };

  return {
    addLeaf,
    canAdd: leaves.length < template.maxLeaves,
    hasContent,
    leafCount: leaves.length,
    moveLeaf,
    removeLeaf,
  };
};
