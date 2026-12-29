import { expect, it } from 'vitest';

import { photoCard } from '../testing/photoCard';
import { pickedCard } from '../testing/pickedCard';
import { createCardIndex } from './createCardIndex';

it('finds every card and prefers the first one with an identifier', () => {
  const older = { ...pickedCard, name: 'Older' };
  const index = createCardIndex([pickedCard], [older, photoCard], [older]);

  expect(index.get(pickedCard.id)).toBe(pickedCard);
  expect(index.get(photoCard.id)).toBe(photoCard);
  expect(index.size).toBe(2);
});
