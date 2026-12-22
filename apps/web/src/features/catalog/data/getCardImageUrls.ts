import type { Card } from '@bindercraft/domain';

interface CardImageUrls {
  readonly large: string;
  readonly small: string;
}

export const getCardImageUrls = (
  card: Pick<Card, 'catalog'> | null,
): CardImageUrls | null => {
  const imageUrl = card?.catalog?.imageUrl;
  if (!imageUrl) return null;
  return { large: `${imageUrl}/high.webp`, small: `${imageUrl}/low.webp` };
};
