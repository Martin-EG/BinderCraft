import { expect, it } from 'vitest';

import { PAGE, POCKET, pocketAreas } from './binderPage';

it('fits nine pockets in the page with an even margin', () => {
  const [first] = pocketAreas;
  const last = pocketAreas.at(-1);

  expect(pocketAreas).toHaveLength(9);
  expect(first).toMatchObject({ x: 6, y: 6 });
  expect(PAGE.width - (last?.x ?? 0) - POCKET.width).toBe(6);
  expect(PAGE.height - (last?.y ?? 0) - POCKET.height).toBe(6);
});
