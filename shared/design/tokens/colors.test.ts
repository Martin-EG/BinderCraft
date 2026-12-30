import { describe, expect, it } from 'vitest';

import { getContrastRatio } from '../testing/getContrastRatio';
import { darkColors, lightColors } from './colors';

describe.each([
  ['light', lightColors],
  ['dark', darkColors],
])('%s theme contrast', (_, colors) => {
  const { artwork, binder, border, brand, card, cover, coverText, interactive } = colors;
  const { status, surface, text } = colors;

  it.each([
    ['primary text', text.primary, surface.canvas],
    ['secondary text', text.secondary, surface.canvas],
    ['secondary text on muted', text.secondary, surface.muted],
    ['primary button', text.onPrimary, interactive.primary],
    ['primary button hover', text.onPrimary, interactive.primaryHover],
    ['danger button', text.onDanger, interactive.danger],
    ['danger button hover', text.onDanger, interactive.dangerHover],
    ['error text', status.error, surface.default],
    ['error notice', status.error, status.errorSurface],
    ['attention text', status.attention, surface.canvas],
    ['brand text', brand.text, brand.surface],
    ['soft brand text', brand.textSoft, brand.surface],
    ['accent button', brand.onAccent, brand.accent],
    ['accent button hover', brand.onAccent, brand.accentHover],
    ['pocket number', binder.pocketNumber, binder.pocket],
    ...Object.entries(card).map(([name, color]) => [
      `${name} card`,
      binder.cardText,
      color,
    ]),
    ...Object.entries(cover).map(([name, color]) => [
      `${name} cover title`,
      coverText[name as keyof typeof coverText],
      color,
    ]),
  ])('%s meets 4.5:1', (_name, foreground = '', background = '') => {
    expect(getContrastRatio(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ['focus ring', border.focus, surface.canvas],
    ['control border', border.control, surface.default],
    ['pocket selection', binder.selection, binder.page],
    ['focus ring on the brand color', brand.accent, brand.surface],
    ['alignment guide', artwork.guide, binder.pocket],
    ['layer handle', artwork.handle, artwork.paper],
    ['pocket border', binder.pocketBorder, binder.page],
  ])('%s meets 3:1', (_name, foreground, background) => {
    expect(getContrastRatio(foreground, background)).toBeGreaterThanOrEqual(3);
  });
});
