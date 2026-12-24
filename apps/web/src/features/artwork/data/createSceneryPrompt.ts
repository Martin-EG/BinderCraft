import type { ArtPromptSettings, PagePicture } from '../types/artPrompt';
import { createPromptSection } from './createPromptSection';
import { describeCoveredPlaces } from './describeCoveredPlaces';
import { describePromptArea } from './describePromptArea';
import { getOpenSides } from './getOpenSides';

const directions = {
  faithful: 'Stay close to the mood and level of detail of the reference.',
  enhanced: 'Add more scenery, depth and dramatic light.',
  creative: 'Make the place richer and more elaborate, but still clearly the same place.',
};

const formatList = new Intl.ListFormat('en');

const describeEdges = (sides: readonly string[]): string =>
  `The scenery at the ${formatList.format(sides)} ${sides.length === 1 ? 'edge' : 'edges'} of its illustration. Continue the ground, plants, buildings, horizon and light outward from there, at the same height and angle.`;

// Image tools can refuse to extend a protected picture, so this asks for a new one.
export const createSceneryPrompt = (
  picture: Omit<PagePicture, 'art' | 'url'>,
  { direction, scene }: Pick<ArtPromptSettings, 'direction' | 'scene'>,
): string => {
  const { card, height, width } = picture;
  const sides = getOpenSides(card, picture);
  const covered = describeCoveredPlaces(picture);
  const wishes = scene.trim();

  return [
    'Use the attached picture only as a reference. Create one new illustration of the place around it. The attached picture itself must not appear in the result. Do not ask questions. Create the picture now.',
    createPromptSection('What to take from the reference', [
      'The palette, the direction and color of the light, the perspective and the scale of the surroundings.',
      'The general feel of the lines and brushwork.',
      ...(sides.length > 0 ? [describeEdges(sides)] : []),
    ]),
    createPromptSection('What must not appear in the result', [
      'The card, its frame, its text, numbers, symbols or logos.',
      'The character, any part of it, its silhouette, or any other character or creature.',
    ]),
    createPromptSection(
      'Places that something else will cover later. Paint only a simple continuation of the scenery there',
      [`A place ${describePromptArea(card, picture)}.`, ...covered],
    ),
    createPromptSection('Scene', [
      'The same kind of place as behind the character in the reference.',
      'If the reference has effects such as sparks, flames, smoke or water, let a few of them appear in the surroundings. Do not invent other effects.',
      directions[direction],
      ...(wishes ? [`Wishes for the scene: ${wishes}`] : []),
    ]),
    createPromptSection('Finished picture', [
      `${width} × ${height} pixels, aspect ratio ${(width / height).toFixed(2)}:1, or the closest available. Never stretch it.`,
      'One continuous scene up to all four sides, without white areas, panels or borders.',
    ]),
  ].join('\n\n');
};
