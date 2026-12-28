import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { BinderLeaf } from '@bindercraft/domain';
import { duplicateLeaf } from '@bindercraft/domain';
import { createId } from '@bindercraft/shared/identity';
import { copyLeafArtwork } from '@features/artwork/data/copyLeafArtwork';
import { artworkKeys } from '@features/artwork/hooks/artworkKeys';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';

import { waitForSavedLeaf } from '../data/waitForSavedLeaf';
import { binderKeys } from './binderKeys';

interface LeafCopy {
  readonly copy: BinderLeaf;
  readonly source: BinderLeaf;
}

export const useDuplicateLeaf = () => {
  const queryClient = useQueryClient();
  const { binder } = useWorkspaceBinder();
  const execute = useWorkspaceStore((state) => state.execute);
  const goToPage = useWorkspaceStore((state) => state.goToPage);
  const { id: binderId, leaves } = binder;
  const { mutate } = useMutation({
    mutationKey: binderKeys.leafCopy(binderId),
    mutationFn: async ({ copy, source }: LeafCopy) => {
      await waitForSavedLeaf(binderId, copy.id);
      await copyLeafArtwork({ binderId, copies: [copy], sources: [source] });
    },
    networkMode: 'always',
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: artworkKeys.binder(binderId) }),
    // Copying a fresh copy has to wait until its own artwork is there.
    scope: { id: `leaf-copy-${binderId}` },
  });

  return (index: number): void => {
    const source = leaves[index];
    if (!source) return;
    const copy = duplicateLeaf(source, createId);
    execute({ type: 'addLeaf', leaf: copy, toIndex: index + 1 });
    goToPage((index + 1) * 2);
    mutate({ copy, source });
  };
};
