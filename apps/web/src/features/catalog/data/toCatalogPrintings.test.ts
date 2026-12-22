import { describe, expect, it } from 'vitest';

import { catalogCards, catalogPrinting, catalogSets } from '../testing/catalogFixture';
import { toCatalogPrintings } from './toCatalogPrintings';

const list = (number: string | null, total: number | null = null) =>
  toCatalogPrintings(catalogCards, catalogSets, { number, total }, 'en');

describe('toCatalogPrintings', () => {
  it('describes physical printings from newest to oldest', () => {
    expect(list(null).map(({ collectorNumber }) => collectorNumber)).toEqual([
      '004/165',
      'TG05',
      '4/102',
    ]);
    expect(list(null)[2]).toEqual(catalogPrinting);
  });

  it('matches collector numbers and set totals', () => {
    expect(list('4')).toHaveLength(2);
    expect(list('4', 102)).toEqual([catalogPrinting]);
    expect(list('tg5')).toMatchObject([{ name: 'Sparkit star' }]);
  });
});
