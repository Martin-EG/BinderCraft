import { useMutation, useQueryClient } from '@tanstack/react-query';

import { duplicateFace } from '@bindercraft/domain';
import { createId } from '@bindercraft/shared/identity';
import { copyFaceArtwork } from '@features/artwork/data/copyFaceArtwork';
import { artworkKeys } from '@features/artwork/hooks/artworkKeys';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';

import { discardStagedFaceCopy } from '../data/discardStagedFaceCopy';
import { stageFaceCopy } from '../data/stageFaceCopy';
import { waitForSavedLeaf } from '../data/waitForSavedLeaf';
import { watchStagedFaceCopy } from '../data/watchStagedFaceCopy';
import type { PageFaceCopy } from '../types/pageFaceCopy';
import { binderKeys } from './binderKeys';

export const useDuplicatePageFace = () => {
  const {
    binder: { id: binderId },
  } = useWorkspaceBinder();
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    meta: { isFaceCopy: true },
    mutationKey: binderKeys.leafCopy(binderId),
    mutationFn: async ({
      mode,
      source,
      target,
      targetArtwork,
      targetLeafId,
    }: PageFaceCopy) => {
      const getWorkspace = () => {
        const workspace = useWorkspaceStore.getState();
        const present = workspace.session?.history.present;
        if (
          workspace.isReadOnly ||
          workspace.saveStatus === 'conflict' ||
          present?.id !== binderId ||
          !present.leaves.some(
            (leaf) => leaf.id === targetLeafId && leaf[target.side] === target,
          ) ||
          !present.leaves.some((leaf) => leaf[source.side] === source) ||
          source.id === target.id
        )
          throw new Error('The faces changed while copying');
        return workspace;
      };

      const copiesArtwork = mode !== 'cards';
      const id = copiesArtwork ? createId() : target.id;
      const face = {
        ...target,
        id,
        placements:
          mode === 'artwork'
            ? target.placements
            : duplicateFace(source, createId, id).placements,
      };

      if (!copiesArtwork) {
        getWorkspace().execute({ type: 'replaceFace', face, faceId: target.id });
        return;
      }

      await waitForSavedLeaf(binderId, targetLeafId, target.id);
      getWorkspace();
      await stageFaceCopy(target.id, face.id, targetArtwork);
      let copied: Awaited<ReturnType<typeof copyFaceArtwork>> = [];
      const discard = () => discardStagedFaceCopy(face.id, copied);
      try {
        copied = await copyFaceArtwork(binderId, [
          { sourceId: source.id, targetId: face.id },
        ]);
        if (copied.length === 0) throw new Error('There is no source artwork to copy');

        await queryClient.invalidateQueries({ queryKey: artworkKeys.binder(binderId) });
        getWorkspace().execute({ type: 'replaceFace', face, faceId: target.id });
        watchStagedFaceCopy(binderId, face.id, discard);
      } catch (error) {
        await discard().catch(() => undefined);
        throw error;
      }
    },
    networkMode: 'always',
    onError: () =>
      queryClient.invalidateQueries({ queryKey: artworkKeys.binder(binderId) }),
    scope: { id: `leaf-copy-${binderId}` },
  });

  return mutate;
};
