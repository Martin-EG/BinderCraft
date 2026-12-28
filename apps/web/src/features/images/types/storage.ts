export interface ArtworkFiles {
  readonly original: Blob;
  readonly preview: Blob;
}

export interface ArtworkStorage {
  readonly copy: (assetId: string, newAssetId: string) => Promise<void>;
  readonly copyPreview: (assetId: string, newAssetId: string) => Promise<void>;
  readonly downloadOriginal: (assetId: string) => Promise<File>;
  readonly getPreviewUrls: (
    assetIds: readonly string[],
  ) => Promise<Readonly<Record<string, string>>>;
  readonly remove: (assetIds: readonly string[]) => Promise<void>;
  readonly removeAll: () => Promise<void>;
  readonly upload: (assetId: string, files: ArtworkFiles) => Promise<void>;
  readonly uploadPreview: (assetId: string, preview: Blob) => Promise<void>;
}
