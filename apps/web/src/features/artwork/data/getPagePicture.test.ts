import { describe, expect, it } from 'vitest';

import type { PromptLayout } from '../types/artPrompt';
import { getPagePicture } from './getPagePicture';

const inside = { pocket: 1, left: 0, top: 0, right: 50, bottom: 70 };
const outside = { pocket: 2, left: 110, top: 0, right: 160, bottom: 70 };
const layout: PromptLayout = {
  width: 100,
  height: 70,
  cards: [inside, outside],
  inserts: [],
};

describe('getPagePicture', () => {
  it('places the card inside the page', () => {
    expect(getPagePicture(layout, 1, 'card.png')).toEqual({
      card: inside,
      height: 70,
      url: 'card.png',
      width: 100,
    });
  });

  it.each([
    ['the card is outside the art', layout, 2, 'card.png'],
    ['no card is chosen', layout, null, 'card.png'],
    ['the card has no picture', layout, 1, null],
    ['no pocket is chosen', null, 1, 'card.png'],
  ])('is unavailable when %s', (_, page, pocket, url) => {
    expect(getPagePicture(page, pocket, url)).toBeNull();
  });
});
