import type { CatalogCard } from '../types/catalog';

// Longer lists of card identifiers risk exceeding the address length of the catalog.
const BATCH_SIZE = 200;

export const loadImageUrls = async (
  cardIds: readonly string[],
  listCardsById: (ids: readonly string[]) => Promise<readonly CatalogCard[]>,
): Promise<Record<string, string>> => {
  const batches = Array.from(
    { length: Math.ceil(cardIds.length / BATCH_SIZE) },
    (_, index) => cardIds.slice(index * BATCH_SIZE, (index + 1) * BATCH_SIZE),
  );
  const results = await Promise.all(batches.map((ids) => listCardsById(ids)));
  return Object.fromEntries(
    results.flat().flatMap(({ id, imageUrl }) => (imageUrl ? [[id, imageUrl]] : [])),
  );
};
