import type { CatalogLanguage } from '@bindercraft/domain';

export const catalogKeys = {
  cards: (
    language: CatalogLanguage,
    name: string,
    setId: string,
    number: string | null,
  ) => ['catalog-cards', language, setId, name.toLocaleLowerCase(), number] as const,
  englishImages: (cardIds: readonly string[]) =>
    ['catalog-english-images', ...cardIds] as const,
  price: (language: CatalogLanguage, cardId: string) =>
    ['catalog-price', language, cardId] as const,
  sets: (language: CatalogLanguage) => ['catalog-sets', language] as const,
};
