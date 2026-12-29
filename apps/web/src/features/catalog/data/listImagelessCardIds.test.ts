import { expect, it } from 'vitest';

import type { CatalogReference } from '@bindercraft/domain';

import { catalogPrinting, imagelessPrinting } from '../testing/catalogFixture';
import { listImagelessCardIds } from './listImagelessCardIds';

const photo = { assetId: 'a', framing: { horizontal: 50, vertical: 50, zoom: 100 } };
const withCatalog = (changes: Partial<CatalogReference>) => ({
  catalog: { ...imagelessPrinting.catalog, ...changes },
});

it('lists each Spanish catalog card without an image once', () => {
  const cards = [
    imagelessPrinting,
    imagelessPrinting,
    withCatalog({ cardId: 'new-1' }),
    withCatalog({ cardId: 'ja-1', language: 'ja' }),
    { ...withCatalog({ cardId: 'photo-1' }), photo },
    catalogPrinting,
    {},
  ];

  expect(listImagelessCardIds(cards)).toEqual(['new-1', 'old-4']);
});
