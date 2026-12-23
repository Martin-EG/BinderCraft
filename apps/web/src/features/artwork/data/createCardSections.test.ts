import { describe, expect, it } from 'vitest';

import type { PromptLayout } from '../types/artPrompt';
import { createCardSections } from './createCardSections';

const card = { pocket: 2, left: 100, top: 0, right: 200, bottom: 140 };
const layout: PromptLayout = {
  width: 100,
  height: 140,
  cards: [card],
  inserts: [{ pocket: 1, left: 0, top: 0, right: 100, bottom: 140 }],
};
const create = (extent: 'artwork' | 'scenery', hasPagePicture = false) =>
  createCardSections(
    card,
    layout,
    { direction: 'enhanced', extent },
    hasPagePicture,
  ).join('\n');

describe('createCardSections', () => {
  it('extends the artwork without repeating the character', () => {
    const text = create('artwork');

    expect(text).toContain('window cut from a much larger painting');
    expect(text).toContain('finish only that part');
    expect(text).toContain('Do not paint a second character');
    expect(text).toContain('Enhanced:');
  });

  it('keeps every part of the character out of the scenery', () => {
    const text = create('scenery');

    expect(text).toContain('Extend only the place around the character');
    expect(text).toContain('silhouettes, faces, eyes or body parts');
    expect(text).not.toContain('finish only that part');
  });

  it('keeps a card that the attached picture already shows', () => {
    expect(create('artwork', true)).toContain('Keep the card exactly as it is');
    expect(create('artwork')).toContain('the real card will cover that place');
  });

  it('says which pockets meet the card', () => {
    expect(create('artwork')).toContain(
      '- left edge of the card: continues into pocket 1',
    );
  });
});
