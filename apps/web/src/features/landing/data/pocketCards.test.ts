import { expect, it } from 'vitest';

import { pocketAreas } from './binderPage';
import { facingPage, plannedPage, sceneCards } from './pocketCards';

it('has one entry for each pocket', () => {
  const pages = [plannedPage, facingPage, sceneCards.left, sceneCards.right];

  expect(pages.map(({ length }) => length)).toEqual(pages.map(() => pocketAreas.length));
});

it('leaves room for the landscape around one card on each page', () => {
  expect(sceneCards.left.filter(Boolean)).toHaveLength(1);
  expect(sceneCards.right.filter(Boolean)).toHaveLength(1);
});
