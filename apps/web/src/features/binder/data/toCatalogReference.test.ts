import { expect, it } from 'vitest';

import { toCatalogReference } from './toCatalogReference';

it('reads a reference only for catalog cards', () => {
  const columns = {
    catalogCardId: 'old-4',
    catalogImageUrl: null,
    catalogLanguage: 'en',
    catalogProvider: 'tcgdex',
  };

  expect(toCatalogReference(columns)).toEqual({
    provider: 'tcgdex',
    cardId: 'old-4',
    language: 'en',
    imageUrl: null,
  });
  expect(toCatalogReference({ ...columns, catalogProvider: null })).toBeUndefined();
});
