import type { CardPhoto } from '@bindercraft/domain';
import { createId } from '@bindercraft/shared/identity';
import { artworkStorage } from '@features/artwork/data/artworkStorage';
import { createPreview } from '@features/artwork/data/createPreview';
import { discardAsset } from '@features/artwork/data/discardAsset';
import type { ArtworkImage, FramingPercent } from '@features/artwork/types/artwork';

import { renderCardPhoto } from './renderCardPhoto';

// Trying a failed save again must not upload the same crop twice.
const uploads = new WeakMap<File, CardPhoto>();

const isSameFraming = (first: FramingPercent, second: FramingPercent): boolean =>
  first.zoom === second.zoom &&
  first.horizontal === second.horizontal &&
  first.vertical === second.vertical;

export const uploadCardPhoto = async (
  { file, source }: ArtworkImage,
  framing: FramingPercent,
): Promise<CardPhoto> => {
  const uploaded = uploads.get(file);
  if (uploaded && isSameFraming(uploaded.framing, framing)) return uploaded;

  const assetId = createId();
  const preview = await createPreview(renderCardPhoto(source, framing));
  try {
    await artworkStorage.upload(assetId, { original: file, preview });
  } catch (error) {
    await discardAsset(assetId);
    throw error;
  }
  const photo = { assetId, framing };
  uploads.set(file, photo);
  return photo;
};
