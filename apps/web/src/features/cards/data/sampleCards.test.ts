import { describe, expect, it } from 'vitest';

import { cardSchema } from '@bindercraft/contracts';

import { sampleCards } from './sampleCards';

describe('sampleCards', () => {
  it('contains valid cards with unique ids', () => {
    expect(sampleCards.every((card) => cardSchema.safeParse(card).success)).toBe(true);
    expect(new Set(sampleCards.map(({ id }) => id)).size).toBe(sampleCards.length);
  });
});
