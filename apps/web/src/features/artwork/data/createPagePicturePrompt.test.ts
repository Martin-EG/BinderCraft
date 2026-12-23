import { describe, expect, it } from 'vitest';

import type { ArtPromptSettings, PromptLayout } from '../types/artPrompt';
import { createPagePicturePrompt } from './createPagePicturePrompt';

const card = { pocket: 4, left: 0, top: 1122, right: 750, bottom: 2172 };
const layout: PromptLayout = {
  width: 1577,
  height: 2172,
  cards: [card],
  inserts: [{ pocket: 1, left: 0, top: 0, right: 750, bottom: 1050 }],
};
const settings: ArtPromptSettings = {
  cardPocket: 4,
  direction: 'faithful',
  extent: 'artwork',
  scene: '',
};

describe('createPagePicturePrompt', () => {
  it('asks to continue the picture beyond the open edges', () => {
    const prompt = createPagePicturePrompt(layout, settings, card);

    expect(prompt).toContain('Outpaint the attached picture');
    expect(prompt).toContain(
      'from 2% to 46% of the width and from 53% to 99% of the height',
    );
    expect(prompt).toContain('- Above it:');
    expect(prompt).toContain('- To the right of it:');
    expect(prompt).not.toContain('- Below it:');
    expect(prompt).not.toContain('- To the left of it:');
    expect(prompt).toContain('1577 × 2172 pixels, aspect ratio 0.73:1');
  });

  it('says how much of the picture is new', () => {
    const prompt = createPagePicturePrompt(layout, settings, card);

    expect(prompt).toContain('only 20% of the finished picture. The other 80%');
    expect(prompt).toContain('Do not paint it again on the canvas');
  });

  it('leaves out what invites the tool to draw a card or a grid', () => {
    const prompt = createPagePicturePrompt(layout, settings, card);

    expect(prompt).not.toMatch(/\bcards?\b|binder|pocket|\{/i);
  });

  it('changes with the extent, direction and scene', () => {
    const prompt = createPagePicturePrompt(
      layout,
      { direction: 'creative', extent: 'scenery', scene: '  A misty lake ' },
      card,
    );

    expect(prompt).toContain('Paint only the place.');
    expect(prompt).not.toContain('finish only that part');
    expect(prompt).toContain('richer and more elaborate');
    expect(prompt).toContain('Wishes for the scene\nA misty lake\n');
    expect(createPagePicturePrompt(layout, settings, card)).not.toContain('Wishes');
  });

  it('names only covered places inside the picture', () => {
    const inside = { pocket: 2, left: 827, top: 0, right: 1577, bottom: 1050 };
    const outside = { pocket: 3, left: 1654, top: 0, right: 2404, bottom: 1050 };
    const prompt = createPagePicturePrompt(
      { ...layout, cards: [card, inside, outside] },
      settings,
      card,
    );

    expect(prompt).toContain('A place inside the image, from x 827 to 1577');
    expect(prompt).not.toContain('outside the image');
  });
});
