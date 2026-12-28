import { expect, it } from 'vitest';

import { isShownInPocket } from './isShownInPocket';

const first = { column: 0, row: 0 };

it('shows a layer everywhere until it has chosen pockets', () => {
  expect(isShownInPocket({ pockets: null }, first)).toBe(true);
  expect(isShownInPocket({ pockets: [first] }, first)).toBe(true);
  expect(isShownInPocket({ pockets: [first] }, { column: 1, row: 0 })).toBe(false);
  expect(isShownInPocket({ pockets: [first] }, { column: 0, row: 1 })).toBe(false);
});
