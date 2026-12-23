import type { ArtPromptSettings, PromptArea, PromptLayout } from '../types/artPrompt';
import { createPromptSection } from './createPromptSection';
import { describeCardEdges } from './describeCardEdges';
import { describePromptArea } from './describePromptArea';

const directions = {
  faithful: 'Faithful: same place, palette, light and level of detail as the card.',
  enhanced:
    'Enhanced: same place and palette, with more scenery, depth and dramatic light.',
  creative:
    'Creative: a richer, more elaborate place that still clearly belongs to this card.',
};

const extents = {
  artwork: [
    'Extend the artwork itself, as if the card were a window cut from a much larger painting and you are painting the rest of it.',
    'Let its effects, such as flames, smoke, water, light, energy and foil-like patterns, burst out of the card and sweep across the page.',
    'If a card edge cuts off a part of the character, such as a tail, wing or flame, finish only that part, starting exactly at that edge. Never repeat a part that is visible on the card.',
    'The character on the card stays the only one. Do not paint a second character, face, eyes or full body, and do not let the page as a whole form one.',
  ],
  scenery: [
    'Extend only the place around the character: sky, ground, plants, rocks, water, smoke, embers and light.',
    'The card is the only source of the character. Do not paint characters, creatures, silhouettes, faces, eyes or body parts, and do not let the page as a whole form one.',
  ],
};

const places = {
  page: 'The attached picture already shows the card in this place. Keep the card exactly as it is, at the same place and size, and paint all of the white area around it.',
  photo:
    'If the card sits inside the image, the real card will cover that place. Fill that place with a simple continuation of the surroundings, without the card or its character.',
};

export const createCardSections = (
  card: PromptArea,
  layout: PromptLayout,
  { direction, extent }: Pick<ArtPromptSettings, 'direction' | 'extent'>,
  hasPagePicture: boolean,
): readonly string[] => [
  createPromptSection('Step 1. Study the attached card', [
    'Look at its art style and technique, line work, texture and shading.',
    'Note the exact palette, the direction and color of the light, the perspective and the depth.',
    'Note the environment and every effect, and what touches each of the four edges.',
    'If the art fills the card, as on full art and illustration rare cards, it continues from the edges of the card. If the art sits in a frame, continue the scene in the frame as if the frame were not there, and ignore the frame and its color.',
  ]),
  createPromptSection('Step 2. Paint the extension', [
    ...extents[extent],
    directions[direction],
    'Work in the same style as the card, so that both look painted by the same hand.',
  ]),
  createPromptSection('Where the card meets the art', [
    `The real card will sit ${describePromptArea(card, layout)}.`,
    ...describeCardEdges(card, layout.inserts),
    'At each edge, shapes, colors, light and motion must line up with what the card shows there.',
    'Let movement and light radiate from the card, so that it stays the focus of the page.',
    hasPagePicture ? places.page : places.photo,
  ]),
];
