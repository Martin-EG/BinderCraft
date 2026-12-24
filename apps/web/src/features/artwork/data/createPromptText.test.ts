import { expect, it } from 'vitest';

import type { ArtPromptSettings } from '../types/artPrompt';
import { createPromptText } from './createPromptText';

const card = { pocket: 5, left: 827, top: 0, right: 1577, bottom: 1050 };
const layout = { cards: [card], height: 1050, inserts: [], width: 2404 };
const picture = {
  art: { height: 1050, left: 0, top: 0, width: 2404 },
  card,
  height: 1050,
  otherCards: [],
  url: 'https://files/card',
  width: 2404,
};
const settings: ArtPromptSettings = {
  cardPocket: 5,
  direction: 'faithful',
  extent: 'artwork',
  scene: '',
};

it.each([
  ['artwork', 'Outpaint the attached picture'],
  ['scenery', 'Paint only the place.'],
  ['reference', 'only as a reference'],
  ['original', 'Create one original landscape'],
] as const)('creates the prompt for %s with a page picture', (extent, text) => {
  expect(createPromptText(layout, picture, { ...settings, extent })).toContain(text);
});

it.each([
  ['artwork', 'Extend the artwork itself'],
  ['scenery', 'Extend only the place'],
  ['reference', 'Extend only the place'],
  ['original', 'Create one original landscape'],
] as const)('creates the prompt for %s without a page picture', (extent, text) => {
  expect(createPromptText(layout, null, { ...settings, extent })).toContain(text);
});
