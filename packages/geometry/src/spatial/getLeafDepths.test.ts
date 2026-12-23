import { describe, expect, it } from 'vitest';

import { CARD_THICKNESS_MM, getLeafDepths } from './getLeafDepths';

describe('getLeafDepths', () => {
  it('stacks page, card, highlight and sleeve', () => {
    const { card, highlight, page, sleeve } = getLeafDepths({ protector: null });

    expect(page).toBeLessThan(card);
    expect(card + CARD_THICKNESS_MM).toBeLessThan(highlight);
    expect(highlight).toBeLessThan(sleeve);
  });

  it('holds the card in the middle of its protector', () => {
    const thickness = 2;
    const depths = getLeafDepths({ protector: { width: 76, height: 102, thickness } });
    const below = depths.card - depths.protector;
    const above = depths.protector + thickness - depths.card - CARD_THICKNESS_MM;

    expect(below).toBeCloseTo(above, 8);
    expect(depths.highlight).toBeGreaterThan(depths.protector + thickness);
  });
});
