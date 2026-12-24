import type { ArtPromptSettings, PagePicture } from '../types/artPrompt';
import { createPromptSection } from './createPromptSection';
import { describeOpenSides } from './describeOpenSides';
import { describePromptArea } from './describePromptArea';

const directions = {
  faithful: 'Stay close to the scenery of the reference and its level of detail.',
  enhanced: 'Add more scenery and depth than the reference shows.',
  creative: 'Make the place richer and more elaborate, but clearly the same place.',
};

export const createReferencePrompt = (
  picture: Omit<PagePicture, 'art' | 'url'>,
  { direction, scene }: Pick<ArtPromptSettings, 'direction' | 'scene'>,
): string => {
  const { card, height, otherCards, width } = picture;
  const wishes = scene.trim();
  const covered = [card, ...otherCards].filter(
    (area) => area.right > 0 && area.bottom > 0 && area.left < width && area.top < height,
  );

  return [
    'Use the attached picture only as a reference. Create one new landscape illustration of the place around it. The attached picture itself must not appear in the result. All choices are made below, so do not ask questions. Create the picture now.',
    createPromptSection('What to take from the reference', [
      'The palette, with the same brightness and saturation. Do not make the colors brighter, darker or more vivid.',
      'The direction and color of the light, the perspective, and the size of plants, rocks and other objects. Do not paint them larger.',
      'The general feel of the lines and brushwork.',
      directions[direction],
    ]),
    createPromptSection('Continue the place around it', [
      ...describeOpenSides(card, picture),
      'Ground, plants, objects and light continue outward at the same height and angle.',
    ]),
    createPromptSection('What must not appear in the result', [
      'The card, its frame, or its text, numbers, symbols and logos.',
      'The character, any part of it, its silhouette, or any other character or creature.',
    ]),
    createPromptSection(
      'Places that will be covered later. Paint only a simple continuation of the scene there',
      covered.map((area) => `A place ${describePromptArea(area, picture)}.`),
    ),
    ...(wishes ? [`Wishes for the scene\n${wishes}`] : []),
    createPromptSection('Finished picture', [
      `Size: ${width} × ${height} pixels, aspect ratio ${(width / height).toFixed(2)}:1. If this size is unavailable, use the closest aspect ratio at the largest size. Never stretch the picture.`,
      'One continuous scene up to all four sides, without white areas, panels, frames or borders.',
    ]),
  ].join('\n\n');
};
