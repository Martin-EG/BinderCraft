import { describe, expect, it } from 'vitest';

import { createPatternCanvas } from '../testing/createPatternCanvas';
import { findCardDrift } from './findCardDrift';

const card = createPatternCanvas(250, 350, 7);
const picture = {
  card: { pocket: 5, left: 275, top: 375, right: 525, bottom: 725 },
  height: 1100,
  width: 800,
};

const createResult = (scale: number, x: number, y: number): HTMLCanvasElement => {
  const result = createPatternCanvas(picture.width, picture.height, 99);
  const width = card.width * scale;
  const height = card.height * scale;
  result
    .getContext('2d')
    ?.drawImage(card, 400 + x - width / 2, 550 + y - height / 2, width, height);
  return result;
};

describe('findCardDrift', () => {
  it.each([
    [1, 0, 0],
    [1, -6, -19],
    [0.95, 12, 8],
    [1.06, -10, 15],
  ])('finds a card with scale %f moved by %i, %i', (scale, x, y) => {
    const drift = findCardDrift(card, createResult(scale, x, y), picture);

    expect(Math.abs((drift?.scale ?? 0) - scale)).toBeLessThanOrEqual(0.015);
    expect(Math.abs((drift?.x ?? Infinity) - x)).toBeLessThan(3);
    expect(Math.abs((drift?.y ?? Infinity) - y)).toBeLessThan(3);
  });

  it('finds nothing when the card is not in the picture', () => {
    const other = createPatternCanvas(picture.width, picture.height, 99);

    expect(findCardDrift(card, other, picture)).toBeNull();
  });
});
