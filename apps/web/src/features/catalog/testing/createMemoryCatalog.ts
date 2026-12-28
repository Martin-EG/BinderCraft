import type { CatalogProvider } from '../types/catalog';
import { catalogCards, catalogPrices, catalogSets } from './catalogFixture';

export const createMemoryCatalog = (): CatalogProvider => ({
  getPrice: async (_, cardId) => catalogPrices[cardId] ?? null,
  listCards: async (_, { name, setId }) =>
    catalogCards.filter(
      (card) =>
        (!setId || card.setId === setId) &&
        card.name.toLowerCase().includes(name.toLowerCase()),
    ),
  listSets: async () => [...catalogSets],
});
