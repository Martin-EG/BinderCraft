import { describe, expect, it } from 'vitest';

import type { CatalogPrinting } from '../types/catalog';
import { filterPrintings } from './filterPrintings';

const createPrinting = (
  cardId: string,
  name: string,
  setName: string,
): CatalogPrinting => ({
  catalog: { cardId, imageUrl: null, language: 'en', provider: 'tcgdex' },
  collectorNumber: '1',
  name,
  setName,
});
const promo = createPrinting('hgssp-HGSS21', 'Suicune', 'HGSS Black Star Promos');
const legend = createPrinting('hgss2-94', 'Suicune & Entei LEGEND', 'Unleashed');
const old = createPrinting('ex10-1', 'Suicune', 'Unseen Forces');
const modern = createPrinting('sv01-1', 'Suicune ex', 'Scarlet & Violet');
const printings = [promo, legend, old, modern];

describe('filterPrintings', () => {
  it('finds a card by the words of its set', () => {
    expect(filterPrintings(printings, 'suicune hgss promo')).toEqual([promo]);
    expect(filterPrintings(printings, 'Unseen Suicune')).toEqual([old]);
    expect(filterPrintings(printings, 'suicune hgss')).toEqual([promo, legend]);
  });

  it('prefers cards with the complete name', () => {
    expect(filterPrintings(printings, 'suicune ex')).toEqual([modern]);
  });

  it('needs every word and leaves one word to the catalog', () => {
    expect(filterPrintings(printings, 'suicune fossil')).toEqual([]);
    expect(filterPrintings(printings, 'anything')).toEqual(printings);
  });
});
