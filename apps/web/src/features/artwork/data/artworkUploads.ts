import { createId } from '@bindercraft/shared/identity';
import { artworkStorage } from '@features/images/data/artworkStorage';
import { createPreview } from '@features/images/data/createPreview';
import { discardAsset } from '@features/images/data/discardAsset';
import type { ArtworkImage } from '@features/images/types/image';

// Retrying a save must send the same asset so the server can recognize it.
const uploadedAssets = new WeakMap<File, string>();
// Undo can bring back an image whose stored file was already deleted.
const deletedAssets = new Set<string>();

export const artworkUploads = {
  register: (file: File, assetId: string): void => {
    uploadedAssets.set(file, assetId);
  },
  deleteAsset: async (assetId: string): Promise<void> => {
    deletedAssets.add(assetId);
    await discardAsset(assetId);
  },
  discard: async (file: File): Promise<void> => {
    const assetId = uploadedAssets.get(file);
    uploadedAssets.delete(file);
    if (assetId) await discardAsset(assetId);
  },
  upload: async ({
    file,
    source,
  }: Pick<ArtworkImage, 'file' | 'source'>): Promise<string> => {
    const uploadedId = uploadedAssets.get(file);
    if (uploadedId && !deletedAssets.has(uploadedId)) return uploadedId;

    const assetId = createId();
    const preview = await createPreview(source);
    try {
      await artworkStorage.upload(assetId, { original: file, preview });
    } catch (error) {
      await discardAsset(assetId);
      throw error;
    }
    uploadedAssets.set(file, assetId);
    return assetId;
  },
};
