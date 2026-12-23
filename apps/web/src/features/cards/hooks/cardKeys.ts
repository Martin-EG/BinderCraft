export const cardKeys = {
  all: ['cards'] as const,
  original: (assetId: string) => ['card-original', assetId] as const,
  photos: (assetIds: readonly string[]) => ['card-photos', ...assetIds] as const,
};
