import type { PromptArea, PromptLayout } from '../types/artPrompt';

const sides = {
  top: 'Above it: show what is higher up in the same place. Begin with everything that its top edge cuts off.',
  right:
    'To the right of it: show what is farther right in the same place. Begin with everything that its right edge cuts off.',
  bottom:
    'Below it: show what is lower down or closer to the viewer in the same place. Begin with everything that its bottom edge cuts off.',
  left: 'To the left of it: show what is farther left in the same place. Begin with everything that its left edge cuts off.',
};

export const describeOpenSides = (
  card: PromptArea,
  { height, width }: Pick<PromptLayout, 'height' | 'width'>,
): readonly string[] => {
  // Less space than this is only the margin around the page.
  const margin = (card.right - card.left) / 4;
  return [
    ...(card.top > margin ? [sides.top] : []),
    ...(width - card.right > margin ? [sides.right] : []),
    ...(height - card.bottom > margin ? [sides.bottom] : []),
    ...(card.left > margin ? [sides.left] : []),
  ];
};
