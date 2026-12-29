import type { Card } from '@bindercraft/domain';

export const addEnglishImages = <CatalogItem extends Pick<Card, 'catalog'>>(
  cards: readonly CatalogItem[],
  imageUrls: Readonly<Record<string, string>>,
): CatalogItem[] =>
  cards.map((card) => {
    const { catalog } = card;
    if (catalog?.language !== 'es' || catalog.imageUrl) return card;
    const imageUrl = imageUrls[catalog.cardId];
    return imageUrl ? { ...card, catalog: { ...catalog, imageUrl } } : card;
  });
