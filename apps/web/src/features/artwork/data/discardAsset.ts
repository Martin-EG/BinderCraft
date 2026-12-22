import { artworkStorage } from './artworkStorage';

// Unused files waste space but never affect a saved design, so cleanup may fail.
export const discardAsset = (assetId: string): Promise<void> =>
  artworkStorage.remove([assetId]).catch(() => undefined);
