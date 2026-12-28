import { describe, expect, it, vi } from 'vitest';

import { createCatalogProvider } from './createCatalogProvider';

const image = 'https://assets.tcgdex.net/en/swsh/swsh3/136';
const furret = { id: 'swsh3-136', image, localId: '136', name: 'Furret' };

const setup = (responses: Readonly<Record<string, unknown>>) => {
  const request = vi.fn<typeof fetch>(async (input) => {
    const path = String(input).replace('https://api.tcgdex.net/v2/', '');
    return path in responses
      ? Response.json(responses[path])
      : new Response(null, { status: 503 });
  });
  return { provider: createCatalogProvider(request), request };
};

describe('createCatalogProvider', () => {
  it('normalizes cards found by name', async () => {
    const { provider, request } = setup({
      'en/cards?name=mr.+mime+%26': [furret, { ...furret, image: undefined }],
    });

    expect(await provider.listCards('en', { name: 'mr. mime &', setId: '' })).toEqual([
      { id: 'swsh3-136', imageUrl: image, name: 'Furret', number: '136', setId: 'swsh3' },
      { id: 'swsh3-136', imageUrl: null, name: 'Furret', number: '136', setId: 'swsh3' },
    ]);
    expect(request.mock.lastCall?.[1]).toMatchObject({ referrerPolicy: 'no-referrer' });
  });

  it('filters the cards of one set by name', async () => {
    const other = { ...furret, id: 'swsh3-1', localId: '1', name: 'Butterfree V' };
    const { provider } = setup({ 'en/sets/swsh3': { cards: [other, furret] } });
    const list = (name: string) => provider.listCards('en', { name, setId: 'swsh3' });

    expect(await list('')).toHaveLength(2);
    expect(await list('FURR')).toMatchObject([{ id: 'swsh3-136' }]);
  });

  it('lists physical sets from newest to oldest', async () => {
    const createSet = (id: string) => ({ cardCount: { official: 9 }, id, name: id });
    const { provider } = setup({
      'es/sets': ['base1', 'A1', 'sv1'].map(createSet),
      'en/series/tcgp': { sets: [{ id: 'A1' }] },
    });

    expect(await provider.listSets('es')).toEqual([
      { cardTotal: 9, id: 'sv1', name: 'sv1' },
      { cardTotal: 9, id: 'base1', name: 'base1' },
    ]);
  });

  it('reads the price of one card', async () => {
    const { provider, request } = setup({
      'en/cards/swsh3-136': {
        pricing: { tcgplayer: { normal: { marketPrice: 0.24 }, unit: 'USD' } },
      },
      'en/cards/swsh3-1': {},
    });

    expect(await provider.getPrice('en', 'swsh3-136')).toEqual({
      amount: 0.24,
      currency: 'USD',
      source: 'tcgplayer',
    });
    expect(await provider.getPrice('en', 'swsh3-1')).toBeNull();
    expect(request.mock.lastCall?.[1]).toMatchObject({ referrerPolicy: 'no-referrer' });
  });

  it('rejects outages and unexpected data', async () => {
    const { provider } = setup({ 'en/cards?name=bad': [{ id: 1 }] });

    await expect(provider.listCards('en', { name: 'x', setId: '' })).rejects.toThrow(
      '503',
    );
    await expect(provider.listCards('en', { name: 'bad', setId: '' })).rejects.toThrow();
  });
});
