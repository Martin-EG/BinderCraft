import { describe, expect, it } from 'vitest';

import { createReferencePrompt } from './createReferencePrompt';

const card = { pocket: 5, left: 827, top: 0, right: 1577, bottom: 1050 };
const picture = { card, height: 1050, otherCards: [], width: 2404 };
const settings = { direction: 'faithful', scene: '' } as const;

describe('createReferencePrompt', () => {
  it('uses the picture without showing it in the result', () => {
    const prompt = createReferencePrompt(picture, settings);

    expect(prompt).toContain('only as a reference');
    expect(prompt).toContain('must not appear in the result');
    expect(prompt).toContain('The character, any part of it');
    expect(prompt).toContain('same brightness and saturation');
    expect(prompt).toContain('2404 × 1050 pixels, aspect ratio 2.29:1');
  });

  it('continues only the open sides', () => {
    const prompt = createReferencePrompt(picture, settings);

    expect(prompt).toContain('- To the left of it:');
    expect(prompt).toContain('- To the right of it:');
    expect(prompt).not.toContain('- Above it:');
    expect(prompt).not.toContain('- Below it:');
  });

  it('keeps the places of all visible cards simple', () => {
    const inside = { pocket: 6, left: 1654, top: 0, right: 2404, bottom: 1050 };
    const outside = { pocket: 8, left: 827, top: 1122, right: 1577, bottom: 2172 };
    const prompt = createReferencePrompt(
      { ...picture, otherCards: [inside, outside] },
      settings,
    );

    expect(prompt).toContain('A place inside the image, from x 827 to 1577');
    expect(prompt).toContain('A place inside the image, from x 1654 to 2404');
    expect(prompt).not.toContain('outside the image');
  });

  it('changes with the direction and scene', () => {
    const prompt = createReferencePrompt(picture, {
      direction: 'creative',
      scene: ' A misty lake ',
    });

    expect(prompt).toContain('richer and more elaborate');
    expect(prompt).toContain('Wishes for the scene\nA misty lake\n');
    expect(createReferencePrompt(picture, settings)).not.toContain('Wishes');
  });
});
