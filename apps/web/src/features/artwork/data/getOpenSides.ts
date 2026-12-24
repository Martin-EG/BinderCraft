import type { OpenSide, PromptArea, PromptLayout } from '../types/artPrompt';

export const getOpenSides = (
  card: PromptArea,
  { height, width }: Pick<PromptLayout, 'height' | 'width'>,
): readonly OpenSide[] => {
  // Less space than this is only the margin around the page.
  const margin = (card.right - card.left) / 4;
  const space: Record<OpenSide, number> = {
    top: card.top,
    right: width - card.right,
    bottom: height - card.bottom,
    left: card.left,
  };
  return (['top', 'right', 'bottom', 'left'] as const).filter(
    (side) => space[side] > margin,
  );
};
