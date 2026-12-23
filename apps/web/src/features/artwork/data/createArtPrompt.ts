import type { ArtPromptSettings, PromptLayout } from '../types/artPrompt';
import { describePromptArea } from './describePromptArea';

const PROMPT_VERSION = 'extended-background-1';

const directions = {
  faithful: 'Continue the place shown on the card as it would naturally look.',
  enhanced:
    'Continue the place shown on the card, with more depth, detail and dramatic light.',
  creative:
    'Imagine a new place inspired by the colors, mood and environment of the card.',
};

const toSection = (title: string, lines: readonly string[]): string =>
  [title, ...lines.map((line) => `- ${line}`)].join('\n');

export const createArtPrompt = (
  layout: PromptLayout,
  { cardPocket, direction, scene }: ArtPromptSettings,
): string => {
  const { cards, height, inserts, width } = layout;
  const card = cards.find(({ pocket }) => pocket === cardPocket);
  const others = cards.filter((area) => area !== card);
  const wishes = scene.trim();

  const intro = card
    ? 'Create one continuous background illustration that extends the scene of the attached trading card photo.'
    : 'Create one continuous background illustration for a page of a trading card binder.';
  const image = toSection('Image', [
    `Size: ${width} × ${height} pixels, aspect ratio ${(width / height).toFixed(2)}:1. If this size is unavailable, use the closest aspect ratio at the largest size. Never stretch the picture.`,
    'Paint a single picture. Do not draw a grid, panels, borders or gaps.',
    'Keep important details away from the outer edges.',
  ]);
  const reference = card
    ? [
        toSection('Reference card', [
          `The real card will sit ${describePromptArea(card, layout)}.`,
          'Match its palette, light direction, perspective and depth so the background flows out from the card.',
          'Do not paint the card or its main character. Continue plain scenery where the card will sit.',
          directions[direction],
        ]),
      ]
    : [];
  const covered = others.length
    ? [
        toSection(
          'Other cards on the page',
          others.map((area) => `A card will sit ${describePromptArea(area, layout)}.`),
        ),
      ]
    : [];
  const requested = wishes ? [`Scene\n${wishes}`] : [];
  const exclusions = toSection('Leave out', [
    'Characters, creatures and their silhouettes.',
    'Cards, card frames, text, letters, numbers, symbols and logos.',
  ]);
  const data = JSON.stringify(
    {
      version: PROMPT_VERSION,
      unit: 'pixel',
      image: { width, height },
      referencePocket: card?.pocket ?? null,
      cards,
      inserts,
    },
    null,
    2,
  );

  return [
    intro,
    image,
    ...reference,
    ...covered,
    ...requested,
    exclusions,
    `Layout data, for reference only. Do not draw it.\n${data}`,
  ].join('\n\n');
};
