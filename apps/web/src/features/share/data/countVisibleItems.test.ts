import { expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { photoCard } from '@features/binder/testing/photoCard';

import { countVisibleItems } from './countVisibleItems';

it('counts each card once and artwork on both sides', () => {
  const binder = buildBinder([
    {
      front: [
        [0, 0, photoCard.id],
        [0, 1, photoCard.id],
      ],
      back: [[0, 0, 'other']],
    },
  ]);
  const findCard = (id: string) => (id === photoCard.id ? photoCard : null);

  expect(countVisibleItems(binder, findCard, () => 2)).toEqual({
    artworks: 4,
    cards: 2,
    photos: 1,
  });
});
