import type { CardPromptSettings, PromptLayout } from '../types/artPrompt';
import { createCardSections } from './createCardSections';
import { createPromptSection } from './createPromptSection';
import { describePromptArea } from './describePromptArea';
import { drawPromptMap } from './drawPromptMap';

const PROMPT_VERSION = 'extended-art-4';

export const createArtPrompt = (
  layout: PromptLayout,
  settings: CardPromptSettings,
): string => {
  const { cardPocket, extent, scene } = settings;
  const { cards, height, inserts, width } = layout;
  const card = cards.find(({ pocket }) => pocket === cardPocket);
  const others = cards.filter((area) => area !== card);
  const wishes = scene.trim();

  const intro = card
    ? 'You are an illustrator of extended art for trading cards. Create one picture that continues the artwork of the attached card into the binder pockets around it. All choices are made below, so do not ask questions. Create the picture now.'
    : 'You are an illustrator of trading card binders. Create one continuous background illustration for a binder page. All choices are made below, so do not ask questions. Create the picture now.';
  const covered = others.length
    ? [
        createPromptSection(
          'Other cards on the page',
          others.map((area) => `A card will sit ${describePromptArea(area, layout)}.`),
        ),
      ]
    : [];
  const requested = wishes ? [`Wishes for the scene\n${wishes}`] : [];
  const image = createPromptSection('Image', [
    `Size: ${width} × ${height} pixels, aspect ratio ${(width / height).toFixed(2)}:1. If this size is unavailable, use the closest aspect ratio at the largest size. Never stretch the picture.`,
    'Paint a single continuous picture. Do not draw a grid, panels, borders or gaps. It is cut into pockets later.',
    'Keep important details away from the outer edges and from the lines between pockets.',
  ]);
  const exclusions = createPromptSection('Leave out', [
    'Cards, card frames, text, letters, numbers, symbols, logos and signatures.',
    'A copy of the card illustration. Everything you paint is new.',
    ...(card ? [] : ['Characters, creatures and their silhouettes.']),
  ]);
  const checks = card
    ? [
        createPromptSection('Check before you finish, and paint again if one fails', [
          'The art lines up with the card at every edge listed above.',
          extent === 'artwork'
            ? 'No second character, face or repeated body part is visible.'
            : 'No character, silhouette or body part is visible.',
          'Style, palette and light match the card.',
          'No object from the card appears a second time.',
          'There is no text, frame, grid or logo around the card.',
        ]),
      ]
    : [];
  const map = `Map of the page, for reference only. Do not draw it.\n${drawPromptMap(layout, card?.pocket ?? null)}`;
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
    ...(card ? createCardSections(card, layout, settings) : []),
    ...covered,
    ...requested,
    image,
    exclusions,
    ...checks,
    map,
    `Layout data, for reference only. Do not draw it.\n${data}`,
  ].join('\n\n');
};
