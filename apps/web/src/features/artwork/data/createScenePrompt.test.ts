import { describe, expect, it } from 'vitest';

import { createScenePrompt } from './createScenePrompt';

const inside = { pocket: 5, left: 827, top: 0, right: 1577, bottom: 1050 };
const outside = { pocket: 8, left: 827, top: 1122, right: 1577, bottom: 2172 };
const layout = { cards: [inside, outside], height: 1050, inserts: [], width: 2404 };

describe('createScenePrompt', () => {
  it('describes the requested place and size', () => {
    const prompt = createScenePrompt(layout, { scene: '  A sunny forest ' });

    expect(prompt).toContain('Scene\nA sunny forest\n');
    expect(prompt).toContain('2404 × 1050 pixels, aspect ratio 2.29:1');
    expect(prompt).toContain('Characters, creatures, people');
  });

  it('has a scene when none is written', () => {
    expect(createScenePrompt(layout, { scene: ' ' })).toContain(
      'Scene\nA quiet natural landscape',
    );
  });

  it('does not refer to a card or an attachment', () => {
    expect(createScenePrompt(layout, { scene: '' })).not.toMatch(
      /\bcards?\b|attach|binder|pocket|pok[eé]mon/i,
    );
  });

  it('names only covered places inside the picture', () => {
    const prompt = createScenePrompt(layout, { scene: '' });

    expect(prompt).toContain('A place inside the image, from x 827 to 1577');
    expect(prompt).not.toContain('outside the image');
    expect(createScenePrompt({ ...layout, cards: [] }, { scene: '' })).not.toContain(
      'Calm places',
    );
  });
});
