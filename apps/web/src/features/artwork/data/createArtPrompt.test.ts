import { describe, expect, it } from 'vitest';

import type { ArtPromptSettings, PromptLayout } from '../types/artPrompt';
import { createArtPrompt } from './createArtPrompt';

const layout: PromptLayout = {
  width: 1500,
  height: 2100,
  cards: [
    { pocket: 3, left: 0, top: 1050, right: 750, bottom: 2100 },
    { pocket: 9, left: 1500, top: 0, right: 2250, bottom: 1050 },
  ],
  inserts: [{ pocket: 1, left: 0, top: 0, right: 750, bottom: 1050 }],
};
const settings: ArtPromptSettings = {
  cardPocket: 3,
  direction: 'faithful',
  extent: 'artwork',
  scene: '',
};

describe('createArtPrompt', () => {
  it('describes the image, the card and what to leave out', () => {
    const prompt = createArtPrompt(layout, settings, false);

    expect(prompt).toContain('1500 × 2100 pixels, aspect ratio 0.71:1');
    expect(prompt).toContain('from x 0 to 750 and y 1050 to 2100 pixels');
    expect(prompt).toContain('A card will sit outside the image, to the right.');
    expect(prompt).toContain('No second character');
    expect(prompt).toContain(
      '[1] [not used] [another card]\n[THE CARD] [not used] [not used]',
    );
    expect(prompt).not.toContain('Wishes');
  });

  it('includes layout data that can be read back', () => {
    const prompt = createArtPrompt(layout, settings, false);
    const data: unknown = JSON.parse(prompt.slice(prompt.indexOf('{')));

    expect(data).toEqual({
      version: 'extended-art-3',
      unit: 'pixel',
      image: { width: 1500, height: 2100 },
      referencePocket: 3,
      cards: layout.cards,
      inserts: layout.inserts,
    });
  });

  it('changes with the direction and scene', () => {
    const prompt = createArtPrompt(
      layout,
      {
        ...settings,
        direction: 'creative',
        scene: '  A misty lake ',
      },
      false,
    );

    expect(prompt).toContain('Creative:');
    expect(prompt).toContain('Wishes for the scene\nA misty lake\n');
  });

  it('keeps scenery free of characters', () => {
    const prompt = createArtPrompt(layout, { ...settings, extent: 'scenery' }, false);

    expect(prompt).toContain('No character, silhouette or body part is visible.');
  });

  it('asks to paint around the card in a page picture', () => {
    const prompt = createArtPrompt(layout, settings, true);

    expect(prompt).toContain('blank binder page with one card in its exact place');
    expect(prompt).toContain('- Other cards, card frames');
    expect(prompt).toContain('no white area is left');
    expect(createArtPrompt(layout, settings, false)).not.toContain('white area');
  });

  it('works without a reference card', () => {
    const prompt = createArtPrompt({ ...layout, cards: [] }, settings, false);

    expect(prompt).not.toContain('attached');
    expect(prompt).not.toContain('Study');
    expect(prompt).toContain('Characters, creatures and their silhouettes.');
    expect(prompt).not.toContain('Other cards');
    expect(prompt).toContain('"referencePocket": null');
  });
});
