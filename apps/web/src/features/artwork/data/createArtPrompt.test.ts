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
const settings: ArtPromptSettings = { cardPocket: 3, direction: 'faithful', scene: '' };

describe('createArtPrompt', () => {
  it('describes the image, the card and what to leave out', () => {
    const prompt = createArtPrompt(layout, settings);

    expect(prompt).toContain('1500 × 2100 pixels, aspect ratio 0.71:1');
    expect(prompt).toContain('from x 0 to 750 and y 1050 to 2100 pixels');
    expect(prompt).toContain('A card will sit outside the image, to the right.');
    expect(prompt).toContain('Characters, creatures and their silhouettes.');
    expect(prompt).not.toContain('Scene\n');
  });

  it('includes layout data that can be read back', () => {
    const prompt = createArtPrompt(layout, settings);
    const data: unknown = JSON.parse(prompt.slice(prompt.indexOf('{')));

    expect(data).toEqual({
      version: 'extended-background-1',
      unit: 'pixel',
      image: { width: 1500, height: 2100 },
      referencePocket: 3,
      cards: layout.cards,
      inserts: layout.inserts,
    });
  });

  it('changes with the direction and scene', () => {
    const prompt = createArtPrompt(layout, {
      ...settings,
      direction: 'creative',
      scene: '  A misty lake ',
    });

    expect(prompt).toContain('Imagine a new place');
    expect(prompt).toContain('Scene\nA misty lake\n');
  });

  it('works without a reference card', () => {
    const prompt = createArtPrompt({ ...layout, cards: [] }, settings);

    expect(prompt).not.toContain('attached');
    expect(prompt).not.toContain('Reference card');
    expect(prompt).not.toContain('Other cards');
    expect(prompt).toContain('"referencePocket": null');
  });
});
