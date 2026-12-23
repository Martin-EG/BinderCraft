import type { ArtPromptSettings, PromptArea, PromptLayout } from '../types/artPrompt';
import { createPromptSection } from './createPromptSection';
import { describeOpenSides } from './describeOpenSides';
import { describePromptArea } from './describePromptArea';
import { getPaintedArea } from './getPaintedArea';

const directions = {
  faithful: 'Stay close to the painted part: same palette, light and level of detail.',
  enhanced:
    'Keep the palette of the painted part. Add more scenery, depth and dramatic light.',
  creative:
    'Make the new areas richer and more elaborate. They still clearly belong to the same place.',
};

const extents = {
  artwork: [
    'If an edge cuts off a part of the character, such as a tail, wing or flame, finish only that part, starting exactly at that edge.',
    'If the painted part has effects such as flames, smoke, water or energy, let them flow out across the canvas. Do not invent effects that it does not have.',
  ],
  scenery: [
    'Paint only the place. If an edge cuts off a part of the character, end it at that edge and continue with the background behind it.',
  ],
};

const getPercent = (part: number, whole: number): number =>
  Math.round((part / whole) * 100);

export const createPagePicturePrompt = (
  layout: PromptLayout,
  { direction, extent, scene }: Omit<ArtPromptSettings, 'cardPocket'>,
  card: PromptArea,
): string => {
  const { cards, height, width } = layout;
  const { bottom, left, right, top } = getPaintedArea(card);
  const share = getPercent((right - left) * (bottom - top), width * height);
  const place = `from ${getPercent(left, width)}% to ${getPercent(right, width)}% of the width and from ${getPercent(top, height)}% to ${getPercent(bottom, height)}% of the height`;
  const wishes = scene.trim();
  const others = cards.filter(
    (area) =>
      area !== card &&
      area.right > 0 &&
      area.bottom > 0 &&
      area.left < width &&
      area.top < height,
  );

  return [
    'Outpaint the attached picture. It is an unfinished painting: one rectangle is painted and the rest is still white canvas. Paint all of the white canvas, so that the rectangle becomes a small window in one much larger scene. All choices are made below, so do not ask questions. Create the picture now.',
    createPromptSection('Keep the painted part', [
      `It covers ${place}. Leave it there, at the same size and unchanged.`,
      'Words, numbers and symbols are printed on top of it. They are not part of the scene. Ignore them, and do not repeat them on the canvas.',
      'If it has a border or a text box, ignore those too, and continue only the illustration.',
    ]),
    createPromptSection('Paint what lies beyond its edges', [
      'First look along each edge and find every object, surface, line and light that the edge cuts off.',
      ...describeOpenSides(card, layout),
      'Each of them crosses the edge at the same point, with the same size, angle, color and thickness. There is no visible seam, outline or change of light at the edge.',
      ...extents[extent],
    ]),
    createPromptSection('Show new areas, not the same area again', [
      `The painted part is only ${share}% of the finished picture. The other ${100 - share}% shows areas that are not visible yet.`,
      'Keep the same camera, perspective and scale. An object on the canvas is as large as the same kind of object at that distance in the painted part. Do not zoom in and do not start the scene again at a larger size.',
      'Every object in the painted part exists once, and it is already painted. Do not paint it again on the canvas. Fill the canvas with different objects that fit the place.',
      'The character is already painted too. Do not paint it or another character, not even as a toy, poster, screen image, hologram, reflection or silhouette.',
    ]),
    createPromptSection('Style', [
      'Same technique, line work, texture and shading as the painted part, as if painted by the same hand.',
      directions[direction],
    ]),
    ...(wishes ? [`Wishes for the scene\n${wishes}`] : []),
    ...(others.length > 0
      ? [
          createPromptSection(
            'Places that will be covered later. Continue the scene there without important details',
            others.map((area) => `A place ${describePromptArea(area, layout)}.`),
          ),
        ]
      : []),
    createPromptSection('Finished picture', [
      `Exactly the same shape as the attached picture: ${width} × ${height} pixels, aspect ratio ${(width / height).toFixed(2)}:1. Do not crop, stretch or add space.`,
      'One continuous picture up to all four sides, without white areas, panels, frames, borders, text or logos.',
    ]),
    createPromptSection('Check the result, and paint again if an answer is no', [
      'Does every line and object that an edge cuts off continue on the other side of that edge?',
      'If the painted part were covered, would the rest show only its surroundings, without the same objects or the character?',
      'Is the painted part in the same place and at the same size?',
    ]),
  ].join('\n\n');
};
