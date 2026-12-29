import type {
  CatalogCard,
  CatalogPrice,
  CatalogPrinting,
  CatalogSet,
} from '../types/catalog';

export const catalogSets: readonly CatalogSet[] = [
  { cardTotal: 165, id: 'new', name: 'New set' },
  { cardTotal: 102, id: 'old', name: 'Old set' },
];

const createCard = (setId: string, number: string, name: string): CatalogCard => ({
  id: `${setId}-${number}`,
  imageUrl: `https://assets.tcgdex.net/en/${setId}/${number}`,
  name,
  number,
  setId,
});

export const catalogPrices: Readonly<Record<string, CatalogPrice>> = {
  'old-4': { amount: 12, currency: 'USD', source: 'tcgplayer' },
};

export const catalogCards: readonly CatalogCard[] = [
  createCard('old', '4', 'Sparkit'),
  createCard('new', '004', 'Sparkit ex'),
  createCard('new', 'TG05', 'Sparkit star'),
  createCard('digital', '4', 'Sparkit pocket'),
];

export const catalogPrinting: CatalogPrinting = {
  catalog: {
    cardId: 'old-4',
    imageUrl: 'https://assets.tcgdex.net/en/old/4',
    language: 'en',
    provider: 'tcgdex',
  },
  collectorNumber: '4/102',
  name: 'Sparkit',
  setName: 'Old set',
};

export const imagelessPrinting: CatalogPrinting = {
  ...catalogPrinting,
  catalog: { ...catalogPrinting.catalog, imageUrl: null, language: 'es' },
};
