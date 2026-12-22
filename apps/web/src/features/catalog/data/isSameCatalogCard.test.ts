import { expect, it } from 'vitest';

import { catalogPrinting } from '../testing/catalogFixture';
import { isSameCatalogCard } from './isSameCatalogCard';

it('compares provider identity and language', () => {
  const { catalog } = catalogPrinting;

  expect(isSameCatalogCard(catalog, { ...catalog, imageUrl: null })).toBe(true);
  expect(isSameCatalogCard(catalog, { ...catalog, language: 'es' })).toBe(false);
  expect(isSameCatalogCard(catalog, { ...catalog, cardId: 'other' })).toBe(false);
  expect(isSameCatalogCard(undefined, undefined)).toBe(false);
});
