import type { Page } from '@playwright/test';

const cards = [
  {
    id: 'old-4',
    image: 'https://assets.tcgdex.net/en/old/4',
    localId: '4',
    name: 'Sparkit',
  },
  { id: 'new-004', localId: '004', name: 'Sparkit ex' },
];
const sets = [
  { cardCount: { official: 102 }, id: 'old', name: 'Old set' },
  { cardCount: { official: 165 }, id: 'new', name: 'New set' },
];
const responses: Readonly<Record<string, unknown>> = {
  '/v2/en/cards': cards,
  '/v2/en/cards/old-4': {
    pricing: { tcgplayer: { normal: { marketPrice: 12 }, unit: 'USD' } },
  },
  '/v2/en/series/tcgp': { sets: [] },
  '/v2/en/sets': sets,
  '/v2/es/cards': [{ id: 'old-4', localId: '4', name: 'Chispa' }],
  '/v2/es/sets': sets,
};
const cardImage = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="825">
  <rect width="600" height="825" rx="30" fill="#c33"/></svg>`;
const headers = { 'Access-Control-Allow-Origin': '*' };

export const mockCatalog = async (page: Page): Promise<void> => {
  await page.route('https://api.tcgdex.net/**', (route) => {
    const body = responses[new URL(route.request().url()).pathname];
    return body
      ? route.fulfill({ headers, json: body })
      : route.fulfill({ headers, status: 404 });
  });
  await page.route('https://assets.tcgdex.net/**', (route) =>
    route.fulfill({ body: cardImage, contentType: 'image/svg+xml', headers }),
  );
};

export const stopCatalog = async (page: Page): Promise<void> => {
  await page.route('https://*.tcgdex.net/**', (route) => route.abort());
};
