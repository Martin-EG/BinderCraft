import type { ArtworkStorage } from '@features/images/types/storage';

interface SignedUrl {
  readonly signedAt: number;
  readonly url: string;
}

export const PHOTO_URL_LIFETIME = 50 * 60 * 1000;

// Reusing links keeps loaded photos on screen when the card list changes.
export const createPhotoUrlLoader = (storage: Pick<ArtworkStorage, 'getPreviewUrls'>) => {
  const signed = new Map<string, SignedUrl>();

  return async (
    assetIds: readonly string[],
  ): Promise<Readonly<Record<string, string>>> => {
    const now = Date.now();
    const expired = assetIds.filter(
      (id) => now - (signed.get(id)?.signedAt ?? 0) >= PHOTO_URL_LIFETIME,
    );
    const urls = await storage.getPreviewUrls(expired);
    Object.entries(urls).forEach(([id, url]) => signed.set(id, { signedAt: now, url }));

    return Object.fromEntries(
      assetIds.flatMap((id) => {
        const url = signed.get(id)?.url;
        return url ? [[id, url]] : [];
      }),
    );
  };
};
