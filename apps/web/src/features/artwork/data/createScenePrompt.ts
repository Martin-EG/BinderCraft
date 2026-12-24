import type { ArtPromptSettings, PromptLayout } from '../types/artPrompt';
import { createPromptSection } from './createPromptSection';
import { describePromptArea } from './describePromptArea';

const DEFAULT_SCENE = 'A quiet natural landscape with plants, rocks and soft daylight.';

export const createScenePrompt = (
  { cards, height, width }: PromptLayout,
  { scene }: Pick<ArtPromptSettings, 'scene'>,
): string => {
  const covered = cards.filter(
    (area) => area.right > 0 && area.bottom > 0 && area.left < width && area.top < height,
  );
  const calmPlaces =
    covered.length > 0
      ? [
          createPromptSection(
            'Calm places. Other things will cover them later, so continue the scene there without important details',
            covered.map(
              (area) => `A place ${describePromptArea(area, { height, width })}.`,
            ),
          ),
        ]
      : [];

  return [
    'Create one original landscape illustration. All choices are made below, so do not ask questions. Create the picture now.',
    `Scene\n${scene.trim() || DEFAULT_SCENE}`,
    createPromptSection('Composition', [
      'Show only the place: its sky, ground, plants, rocks, water, weather and light.',
      'Use a clear foreground, middle distance and background, with one light direction and one palette.',
      'Spread the interesting details over the whole picture, and keep them away from the outer edges.',
    ]),
    createPromptSection('Style', [
      'A hand-painted storybook background with soft brushwork, natural textures and rich color.',
      'Design everything yourself. Do not imitate an existing picture, artist or brand.',
    ]),
    ...calmPlaces,
    createPromptSection('Leave out', [
      'Characters, creatures, people and their silhouettes.',
      'Text, letters, numbers, symbols, logos and signatures.',
      'Panels, grids, frames, borders and white areas.',
    ]),
    createPromptSection('Finished picture', [
      `Size: ${width} × ${height} pixels, aspect ratio ${(width / height).toFixed(2)}:1. If this size is unavailable, use the closest aspect ratio at the largest size. Never stretch the picture.`,
      'One continuous picture up to all four sides.',
    ]),
  ].join('\n\n');
};
