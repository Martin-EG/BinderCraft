export const binderKeys = {
  all: ['binders'] as const,
  archived: ['binders', 'archived'] as const,
  detail: (id: string) => ['binder', id] as const,
  saved: (id: string) => ['saved-binder', id] as const,
  localImport: ['local-import'] as const,
  cards: ['cards'] as const,
  cardOriginal: (assetId: string) => ['card-original', assetId] as const,
  cardPhotos: (assetIds: readonly string[]) => ['card-photos', ...assetIds] as const,
};
