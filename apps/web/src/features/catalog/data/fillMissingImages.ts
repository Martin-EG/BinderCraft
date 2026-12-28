import type { CatalogCard } from '../types/catalog';

type LoadImageUrls = (
  cardIds: readonly string[],
) => Promise<Readonly<Record<string, string>>>;

export const fillMissingImages = async (
  cards: readonly CatalogCard[],
  loadImageUrls: LoadImageUrls,
): Promise<CatalogCard[]> => {
  const missingIds = cards.flatMap(({ id, imageUrl }) => (imageUrl ? [] : [id]));
  if (missingIds.length === 0) return [...cards];
  // Cards without a picture are still useful, so a failed request must not hide them.
  const imageUrls = await loadImageUrls(missingIds).catch(
    (): Readonly<Record<string, string>> => ({}),
  );

  return cards.map((card) => ({
    ...card,
    imageUrl: card.imageUrl ?? imageUrls[card.id] ?? null,
  }));
};
