import { describe, expect, it } from 'vitest';

import type { PromptLayout } from '../types/artPrompt';
import { getPagePicture } from './getPagePicture';

const inside = { pocket: 1, left: 0, top: 0, right: 50, bottom: 70 };
const right = { pocket: 2, left: 110, top: 0, right: 160, bottom: 70 };
const above = { pocket: 3, left: -60, top: -80, right: -10, bottom: -10 };
const layout: PromptLayout = {
  width: 100,
  height: 70,
  cards: [inside, right, above],
  inserts: [],
};

describe('getPagePicture', () => {
  it('has the size of the art when the card is inside it', () => {
    expect(getPagePicture(layout, 1, 'card.png')).toEqual({
      art: { height: 70, left: 0, top: 0, width: 100 },
      card: inside,
      height: 70,
      otherCards: [right, above],
      url: 'card.png',
      width: 100,
    });
  });

  it('grows to include a card after the art', () => {
    expect(getPagePicture(layout, 2, 'card.png')).toMatchObject({
      art: { left: 0, top: 0, width: 100 },
      card: right,
      height: 70,
      width: 160,
    });
  });

  it('moves the art when the card is before it', () => {
    expect(getPagePicture(layout, 3, 'card.png')).toMatchObject({
      art: { height: 70, left: 60, top: 80, width: 100 },
      card: { pocket: 3, left: 0, top: 0, right: 50, bottom: 70 },
      height: 150,
      otherCards: [
        { pocket: 1, left: 60, top: 80, right: 110, bottom: 150 },
        { pocket: 2, left: 170, top: 80, right: 220, bottom: 150 },
      ],
      width: 160,
    });
  });

  it.each([
    ['no card is chosen', layout, null, 'card.png'],
    ['the card has no picture', layout, 1, null],
    ['no pocket is chosen', null, 1, 'card.png'],
  ])('is unavailable when %s', (_, page, pocket, url) => {
    expect(getPagePicture(page, pocket, url)).toBeNull();
  });
});
