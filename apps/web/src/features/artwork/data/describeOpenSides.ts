import type { OpenSide, PromptArea, PromptLayout } from '../types/artPrompt';
import { getOpenSides } from './getOpenSides';

const sides: Record<OpenSide, string> = {
  top: 'Above it: show what is higher up in the same place. Begin with everything that its top edge cuts off.',
  right:
    'To the right of it: show what is farther right in the same place. Begin with everything that its right edge cuts off.',
  bottom:
    'Below it: show what is lower down or closer to the viewer in the same place. Begin with everything that its bottom edge cuts off.',
  left: 'To the left of it: show what is farther left in the same place. Begin with everything that its left edge cuts off.',
};

export const describeOpenSides = (
  card: PromptArea,
  picture: Pick<PromptLayout, 'height' | 'width'>,
): readonly string[] => getOpenSides(card, picture).map((side) => sides[side]);
