import { describe, expect, it } from 'vitest';

import { createSceneryPrompt } from './createSceneryPrompt';

const card = { pocket: 2, left: 827, top: 0, right: 1577, bottom: 1050 };
const picture = { card, height: 1050, otherCards: [], width: 2404 };
const settings = { direction: 'faithful', scene: '' } as const;

describe('createSceneryPrompt', () => {
  it('asks for a new picture of the place without the card or character', () => {
    const prompt = createSceneryPrompt(picture, settings);

    expect(prompt).toContain('Use the attached picture only as a reference');
    expect(prompt).toContain('The card, its frame, its text');
    expect(prompt).toContain('The character, any part of it');
    expect(prompt).toContain('from x 827 to 1577 and y 0 to 1050 pixels');
    expect(prompt).toContain('2404 × 1050 pixels, aspect ratio 2.29:1');
  });

  it('leaves out requests to copy the picture, which image tools can refuse', () => {
    expect(createSceneryPrompt(picture, settings)).not.toMatch(
      /outpaint|unchanged|same hand|same technique/i,
    );
  });

  it('names the open edges', () => {
    const corner = { ...card, left: 0, right: 750 };

    expect(createSceneryPrompt(picture, settings)).toContain('the right and left edges');
    expect(createSceneryPrompt({ ...picture, card: corner }, settings)).toContain(
      'the right edge of',
    );
    expect(
      createSceneryPrompt({ ...picture, card: corner, width: 750 }, settings),
    ).not.toContain('The scenery at the');
  });

  it('changes with the direction and scene', () => {
    const prompt = createSceneryPrompt(picture, {
      direction: 'creative',
      scene: '  A misty lake ',
    });

    expect(prompt).toContain('richer and more elaborate');
    expect(prompt).toContain('- Wishes for the scene: A misty lake\n');
    expect(createSceneryPrompt(picture, settings)).not.toContain('Wishes');
  });

  it('names the other covered places', () => {
    const other = { pocket: 1, left: 0, top: 0, right: 750, bottom: 1050 };

    expect(createSceneryPrompt({ ...picture, otherCards: [other] }, settings)).toContain(
      '- A place inside the image, from x 0 to 750',
    );
  });
});
