import type { CatalogProvider } from '../types/catalog';
import { catalogCards, catalogSets } from './catalogFixture';

export const createMemoryCatalog = (): CatalogProvider => ({
  listCards: async (_, { name, setId }) =>
    catalogCards.filter(
      (card) =>
        (!setId || card.setId === setId) &&
        card.name.toLowerCase().includes(name.toLowerCase()),
    ),
  listSets: async () => [...catalogSets],
});
