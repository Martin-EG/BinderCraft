import type { Card } from '@bindercraft/domain';

export const addEnglishImages = (
  cards: readonly Card[],
  imageUrls: Readonly<Record<string, string>>,
): Card[] =>
  cards.map((card) => {
    const { catalog } = card;
    if (catalog?.language !== 'es' || catalog.imageUrl) return card;
    const imageUrl = imageUrls[catalog.cardId];
    return imageUrl ? { ...card, catalog: { ...catalog, imageUrl } } : card;
  });
