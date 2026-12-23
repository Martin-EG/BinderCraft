import { describe, expect, it } from 'vitest';

import type { PromptArea } from '../types/artPrompt';
import { drawPromptMap } from './drawPromptMap';

const createArea = (pocket: number, left: number, top: number): PromptArea => ({
  pocket,
  left,
  right: left + 100,
  top,
  bottom: top + 140,
});

describe('drawPromptMap', () => {
  it('shows where the card sits between the pockets', () => {
    const cards = [createArea(4, 111, 150), createArea(1, 0, 0)];
    const inserts = [createArea(2, 110, 0), createArea(3, 0, 151)];

    expect(drawPromptMap({ cards, inserts }, 4)).toBe(
      '[another card] [2]\n[3] [THE CARD]',
    );
  });

  it('marks pockets that the art does not cover', () => {
    const inserts = [createArea(1, 0, 0), createArea(4, 110, 150)];

    expect(drawPromptMap({ cards: [], inserts }, null)).toBe(
      '[1] [not used]\n[not used] [4]',
    );
    expect(drawPromptMap({ cards: [], inserts: [] }, null)).toBe('');
  });

  it('keeps an empty column between distant pockets', () => {
    const inserts = [createArea(1, 0, 0), createArea(3, 220, 0)];

    expect(drawPromptMap({ cards: [], inserts }, null)).toBe('[1] [not used] [3]');
  });
});
