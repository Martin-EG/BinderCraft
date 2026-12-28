import { describe, expect, it } from 'vitest';

import { toggleShownPocket } from './toggleShownPocket';

const [first, second, third] = [0, 1, 2].map((column) => ({ column, row: 0 }));
if (!first || !second || !third) throw new Error('Expected three pockets');
const available = [first, second, third];

describe('toggleShownPocket', () => {
  it('hides a layer in one pocket and shows it again', () => {
    const hidden = toggleShownPocket({ pockets: null }, second, available);

    expect(hidden).toEqual({ pockets: [first, third] });
    expect(toggleShownPocket(hidden, second, available)).toEqual({ pockets: null });
  });

  it('keeps the order of the page', () => {
    expect(toggleShownPocket({ pockets: [third] }, first, available)).toEqual({
      pockets: [first, third],
    });
  });

  it('forgets pockets that the artwork no longer uses', () => {
    const elsewhere = { column: 0, row: 5 };

    expect(toggleShownPocket({ pockets: [elsewhere, first] }, second, available)).toEqual(
      { pockets: [first, second] },
    );
  });
});
