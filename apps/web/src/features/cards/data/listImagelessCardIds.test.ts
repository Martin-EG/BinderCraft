import { expect, it } from 'vitest';

import type { Card } from '@bindercraft/domain';

import { photoCard } from '../testing/photoCard';
import { imagelessCard, pickedCard } from '../testing/pickedCard';
import { listImagelessCardIds } from './listImagelessCardIds';

const withCatalog = (changes: Partial<NonNullable<Card['catalog']>>): Card => ({
  ...imagelessCard,
  catalog: imagelessCard.catalog && { ...imagelessCard.catalog, ...changes },
});

it('lists each Spanish catalog card without an image once', () => {
  const cards = [
    imagelessCard,
    { ...imagelessCard, id: 'copy' },
    withCatalog({ cardId: 'new-1' }),
    pickedCard,
    photoCard,
    { ...imagelessCard, photo: photoCard.photo },
    withCatalog({ cardId: 'ja-1', language: 'ja' }),
  ];

  expect(listImagelessCardIds(cards)).toEqual(['new-1', 'old-4']);
});
