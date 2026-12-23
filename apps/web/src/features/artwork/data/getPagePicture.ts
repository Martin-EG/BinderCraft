import type { PagePicture, PromptLayout } from '../types/artPrompt';

export const getPagePicture = (
  layout: PromptLayout | null,
  cardPocket: number | null,
  url: string | null,
): PagePicture | null => {
  const card = layout?.cards.find(({ pocket }) => pocket === cardPocket);
  if (!layout || !card || !url) return null;
  const { height, width } = layout;
  const isInside =
    card.left >= 0 && card.top >= 0 && card.right <= width && card.bottom <= height;
  return isInside ? { card, height, url, width } : null;
};
