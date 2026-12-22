import { expect, it } from 'vitest';

import { catalogKeys } from './catalogKeys';

it('shares results between equal searches', () => {
  expect(catalogKeys.cards('en', 'PIKA', '')).toEqual(
    catalogKeys.cards('en', 'pika', ''),
  );
  expect(catalogKeys.sets('en')).not.toEqual(catalogKeys.sets('es'));
});
