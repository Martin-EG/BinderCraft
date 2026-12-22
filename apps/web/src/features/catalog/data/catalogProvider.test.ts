import { expect, it, vi } from 'vitest';

import { catalogProvider } from './catalogProvider';

vi.unmock('./catalogProvider');

it('exposes the catalog operations', () => {
  expect(Object.keys(catalogProvider).toSorted()).toEqual(['listCards', 'listSets']);
});
