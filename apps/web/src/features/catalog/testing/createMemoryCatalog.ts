import { listNumberSpellings } from '../data/listNumberSpellings';
import type { CatalogProvider } from '../types/catalog';
import { catalogCards, catalogPrices, catalogSets } from './catalogFixture';

export const createMemoryCatalog = (): CatalogProvider => ({
  getEnglishImages: async (cardIds) =>
    Object.fromEntries(
      catalogCards.flatMap(({ id, imageUrl }) =>
        imageUrl && cardIds.includes(id) ? [[id, imageUrl]] : [],
      ),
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
