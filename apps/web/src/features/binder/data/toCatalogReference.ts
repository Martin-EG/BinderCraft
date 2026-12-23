export interface CatalogColumns {
  readonly catalogCardId: string | null;
  readonly catalogImageUrl: string | null;
  readonly catalogLanguage: string | null;
  readonly catalogProvider: string | null;
}

export const toCatalogReference = ({
  catalogCardId,
  catalogImageUrl,
  catalogLanguage,
  catalogProvider,
}: CatalogColumns) =>
  catalogProvider
    ? {
        provider: catalogProvider,
        cardId: catalogCardId,
        language: catalogLanguage,
        imageUrl: catalogImageUrl,
      }
    : undefined;
