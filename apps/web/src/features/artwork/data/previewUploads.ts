import { createId } from '@bindercraft/shared/identity';
import { artworkStorage } from '@features/images/data/artworkStorage';
import { discardAsset } from '@features/images/data/discardAsset';

interface UploadedPreview {
  readonly assetId: string;
  readonly key: string;
}

// Retrying the same content must send the same preview so the server can recognize it.
let latest: UploadedPreview | null = null;

export const previewUploads = {
  discard: async (): Promise<void> => {
    const assetId = latest?.assetId;
    latest = null;
    if (assetId) await discardAsset(assetId);
  },
  upload: async (key: string, createPreview: () => Promise<Blob>): Promise<string> => {
    if (latest?.key === key) return latest.assetId;

    const assetId = createId();
    await artworkStorage.uploadPreview(assetId, await createPreview());
    latest = { assetId, key };
    return assetId;
  },
};
