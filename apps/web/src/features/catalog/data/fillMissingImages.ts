import type { CatalogCard } from '../types/catalog';

// Longer lists of card identifiers risk exceeding the address length of the catalog.
const BATCH_SIZE = 200;

type ListCardsById = (ids: readonly string[]) => Promise<readonly CatalogCard[]>;

export const fillMissingImages = async (
  cards: readonly CatalogCard[],
  listCardsById: ListCardsById,
): Promise<CatalogCard[]> => {
  const missingIds = cards.flatMap(({ id, imageUrl }) => (imageUrl ? [] : [id]));
  const batches = Array.from(
    { length: Math.ceil(missingIds.length / BATCH_SIZE) },
    (_, index) => missingIds.slice(index * BATCH_SIZE, (index + 1) * BATCH_SIZE),
  );
  // Cards without a picture are still useful, so a failed batch must not hide them.
  const results = await Promise.allSettled(batches.map((ids) => listCardsById(ids)));
  const imageUrls = new Map(
    results
      .flatMap((result) => (result.status === 'fulfilled' ? result.value : []))
      .map(({ id, imageUrl }) => [id, imageUrl]),
  );

  return cards.map((card) => ({
    ...card,
    imageUrl: card.imageUrl ?? imageUrls.get(card.id) ?? null,
  }));
};
