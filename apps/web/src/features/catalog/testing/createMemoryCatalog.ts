import { listNumberSpellings } from '../data/listNumberSpellings';
import { loadImageUrls } from '../data/loadImageUrls';
import type { CatalogProvider } from '../types/catalog';
import { catalogCards, catalogPrices, catalogSets } from './catalogFixture';

export const createMemoryCatalog = (): CatalogProvider => ({
  getEnglishImages: (cardIds) =>
    loadImageUrls(cardIds, async (ids) =>
      catalogCards.filter(({ id }) => ids.includes(id)),
    ),
  getPrice: async (_, cardId) => catalogPrices[cardId] ?? null,
  listCards: async (_, { name, number, setId }) =>
    catalogCards.filter(
      (card) =>
        (!setId || card.setId === setId) &&
        (!number || listNumberSpellings(number).includes(card.number)) &&
        card.name.toLowerCase().includes(name.toLowerCase()),
    ),
  listSets: async () => [...catalogSets],
});
