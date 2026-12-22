import { RevisionConflictError } from '@features/binder/data/RevisionConflictError';

import type { ArtworkImage } from '../types/artwork';
import type { DesignSettings, SavedDesign } from '../types/design';
import { artworkUploads } from './artworkUploads';
import { designRepository } from './designRepository';
import { discardAsset } from './discardAsset';

interface SaveDesignInput {
  readonly designId: string;
  readonly faceId: string;
  readonly image: ArtworkImage;
  readonly saved: SavedDesign | null;
  readonly settings: DesignSettings;
}

export const saveFaceDesign = async ({
  designId,
  faceId,
  image,
  saved,
  settings: { framing, gapMode, region },
}: SaveDesignInput): Promise<SavedDesign> => {
  const { file, source } = image;
  const isSameImage = saved?.original === file;
  const assetId = isSameImage ? saved.design.assetId : await artworkUploads.upload(image);

  try {
    const design = await designRepository.save({
      assetId,
      faceId,
      framing,
      gapMode,
      id: designId,
      region,
      width: source.width,
      height: source.height,
      revision: saved?.design.revision ?? 0,
    });
    if (saved && !isSameImage) await discardAsset(saved.design.assetId);
    return { design, original: file };
  } catch (error) {
    // Other failures may hide a completed save that already uses this image.
    if (error instanceof RevisionConflictError && !isSameImage) {
      await artworkUploads.discard(file);
    }
    throw error;
  }
};
