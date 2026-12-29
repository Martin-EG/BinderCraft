import { expect, it } from 'vitest';

import { catalogKeys } from './catalogKeys';

it('shares results between equal searches', () => {
  expect(catalogKeys.cards('en', 'PIKA', '', null)).toEqual(
    catalogKeys.cards('en', 'pika', '', null),
  );
  expect(catalogKeys.cards('en', '', '', '4')).not.toEqual(
    catalogKeys.cards('en', '', '', '5'),
  );
  expect(catalogKeys.englishImages(['a', 'b'])).toEqual([
    'catalog-english-images',
    'a',
    'b',
  ]);
  expect(catalogKeys.sets('en')).not.toEqual(catalogKeys.sets('es'));
});
