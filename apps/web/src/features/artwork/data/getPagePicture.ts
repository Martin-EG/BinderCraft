import type { PagePicture, PromptArea, PromptLayout } from '../types/artPrompt';

export const getPagePicture = (
  layout: PromptLayout | null,
  cardPocket: number | null,
  url: string | null,
): PagePicture | null => {
  const card = layout?.cards.find(({ pocket }) => pocket === cardPocket);
  if (!layout || !card || !url) return null;
  const { cards, height, width } = layout;
  // A card beside the art makes the picture larger, so that both are visible.
  const left = Math.min(card.left, 0);
  const top = Math.min(card.top, 0);
  const move = (area: PromptArea): PromptArea => ({
    pocket: area.pocket,
    left: area.left - left,
    top: area.top - top,
    right: area.right - left,
    bottom: area.bottom - top,
  });

  return {
    art: { height, left: 0 - left, top: 0 - top, width },
    card: move(card),
    height: Math.max(card.bottom, height) - top,
    otherCards: cards.filter((area) => area !== card).map(move),
    url,
    width: Math.max(card.right, width) - left,
  };
};
