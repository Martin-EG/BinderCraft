import { describe, expect, it } from 'vitest';

import { createSheetLayout } from './createSheetLayout';
import { paperSizes } from './paperSizes';

const trim = { width: 63.5, height: 88.9 };

describe('createSheetLayout', () => {
  it.each(['a4', 'letter'] as const)(
    'keeps %s panels printable and apart',
    (paperKey) => {
      const paper = paperSizes[paperKey];
      const { sheetCount, slots } = createSheetLayout(paper, trim, 9);
      const firstSheet = slots.filter(({ sheet }) => sheet === 0);

      expect(firstSheet).toHaveLength(4);
      expect(sheetCount).toBe(3);
      slots.forEach(({ x, y }) => {
        expect(x).toBeGreaterThanOrEqual(10);
        expect(x + trim.width).toBeLessThanOrEqual(paper.width - 10);
        expect(y).toBeGreaterThanOrEqual(24);
        expect(y + trim.height).toBeLessThanOrEqual(paper.height - 28);
      });
      expect((firstSheet[1]?.x ?? 0) - (firstSheet[0]?.x ?? 0)).toBeCloseTo(77.5, 8);
      expect((firstSheet[2]?.y ?? 0) - (firstSheet[0]?.y ?? 0)).toBeCloseTo(102.9, 8);
    },
  );

  it('never shrinks an insert to fit', () => {
    expect(() => createSheetLayout(paperSizes.a4, { width: 250, height: 90 }, 1)).toThrow(
      'does not fit',
    );
  });

  it.each([0, 1.5])('rejects %d panels', (count) => {
    expect(() => createSheetLayout(paperSizes.a4, trim, count)).toThrow(RangeError);
  });
});
