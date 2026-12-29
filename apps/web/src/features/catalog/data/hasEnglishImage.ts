import type { Card } from '@bindercraft/domain';

const ENGLISH_IMAGES = 'https://assets.tcgdex.net/en/';

export const hasEnglishImage = (
  card: Pick<Card, 'catalog' | 'photo'> | null | undefined,
): boolean => {
  if (!card?.catalog || card.photo) return false;
  const { imageUrl, language } = card.catalog;
  return language !== 'en' && Boolean(imageUrl?.startsWith(ENGLISH_IMAGES));
};
