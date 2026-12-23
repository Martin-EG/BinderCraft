import type { PromptArea, PromptLayout } from '../types/artPrompt';

export const describePromptArea = (
  { bottom, left, right, top }: PromptArea,
  { height, width }: Pick<PromptLayout, 'height' | 'width'>,
): string => {
  const sides = [
    ...(bottom <= 0 ? ['above'] : []),
    ...(top >= height ? ['below'] : []),
    ...(right <= 0 ? ['to the left'] : []),
    ...(left >= width ? ['to the right'] : []),
  ];
  return sides.length > 0
    ? `outside the image, ${sides.join(' and ')}`
    : `inside the image, from x ${left} to ${right} and y ${top} to ${bottom} pixels`;
};
