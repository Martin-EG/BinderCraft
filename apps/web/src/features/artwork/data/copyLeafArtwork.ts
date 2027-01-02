import type { LeafArtworkCopy } from '../types/leafArtwork';
import { copyFaceArtwork } from './copyFaceArtwork';

export const copyLeafArtwork = async ({
  binderId,
  copies,
  sources,
}: LeafArtworkCopy): Promise<void> => {
  await copyFaceArtwork(
    binderId,
    sources.flatMap((leaf, index) => {
      const copy = copies[index];
      return copy
        ? (['front', 'back'] as const).map((side) => ({
            sourceId: leaf[side].id,
            targetId: copy[side].id,
          }))
        : [];
    }),
  );
};
