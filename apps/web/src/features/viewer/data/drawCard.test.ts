import { describe, expect, it } from 'vitest';

import { lightColors } from '@bindercraft/shared/design';

import { readPixel } from '../testing/readPixel';
import { drawCard } from './drawCard';

describe('drawCard', () => {
  it('uses the tone and proportions of the flat card', () => {
    const canvas = drawCard('Mossfang', 'aqua', lightColors);

    expect([canvas.width, canvas.height]).toEqual([315, 440]);
    expect(readPixel(canvas, 2, 2)).toBe(lightColors.card.aqua);
  });

  it('leaves room below a long name', () => {
    const canvas = drawCard(
      'A card with a very long name '.repeat(5),
      'sky',
      lightColors,
    );

    expect(readPixel(canvas, 100, 435)).toBe(lightColors.card.sky);
  });
});
