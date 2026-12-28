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

    expect(
      await provider.listCards('en', { name: 'mr. mime &', number: null, setId: '' }),
    ).toEqual([
      { id: 'swsh3-136', imageUrl: image, name: 'Furret', number: '136', setId: 'swsh3' },
      { id: 'swsh3-136', imageUrl: null, name: 'Furret', number: '136', setId: 'swsh3' },
    ]);
    expect(request.mock.lastCall?.[1]).toMatchObject({ referrerPolicy: 'no-referrer' });
  });

  it('finds cards by number alone', async () => {
    const { provider } = setup({ 'en/cards?localId=eq%3A136%7C0136': [furret] });

    expect(
      await provider.listCards('en', { name: '', number: '136', setId: '' }),
    ).toMatchObject([{ id: 'swsh3-136' }]);
  });

  it('filters the cards of one set by name', async () => {
    const other = { ...furret, id: 'swsh3-1', localId: '1', name: 'Butterfree V' };
    const { provider } = setup({ 'en/sets/swsh3': { cards: [other, furret] } });
    const list = (name: string) =>
      provider.listCards('en', { name, number: null, setId: 'swsh3' });

    expect(await list('')).toHaveLength(2);
    expect(await list('FURR')).toMatchObject([{ id: 'swsh3-136' }]);
  });

  it('borrows English images for Spanish cards without one', async () => {
    const spanish = 'https://assets.tcgdex.net/es/swsh/swsh3/1';
    const { provider, request } = setup({
      'es/cards?name=furret': [
        { ...furret, image: undefined, name: 'Furret ES' },
        { ...furret, id: 'swsh3-1', image: spanish, localId: '1' },
      ],
      'en/cards?id=eq%3Aswsh3-136': [furret],
    });

    expect(
      await provider.listCards('es', { name: 'furret', number: null, setId: '' }),
    ).toMatchObject([
      { imageUrl: image, name: 'Furret ES' },
      { id: 'swsh3-1', imageUrl: spanish },
    ]);
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('reads English images by card identifier', async () => {
    const { provider } = setup({ 'en/cards?id=eq%3Aswsh3-136%7Cx-1': [furret] });

    expect(await provider.getEnglishImages(['swsh3-136', 'x-1'])).toEqual({
      'swsh3-136': image,
    });
    await expect(provider.getEnglishImages(['offline-1'])).rejects.toThrow('503');
  });

  it('keeps Spanish cards when the English images are not available', async () => {
    const { provider } = setup({
      'es/sets/swsh3': { cards: [{ ...furret, image: undefined }] },
    });

    expect(
      await provider.listCards('es', { name: '', number: null, setId: 'swsh3' }),
    ).toMatchObject([{ id: 'swsh3-136', imageUrl: null }]);
  });

  it('does not borrow images for Japanese cards', async () => {
    const { provider, request } = setup({
      'ja/cards?name=furret': [{ ...furret, image: undefined }],
    });

    await provider.listCards('ja', { name: 'furret', number: null, setId: '' });
    expect(request).toHaveBeenCalledOnce();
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

    await expect(
      provider.listCards('en', { name: 'x', number: null, setId: '' }),
    ).rejects.toThrow('503');
    await expect(
      provider.listCards('en', { name: 'bad', number: null, setId: '' }),
    ).rejects.toThrow();
  });
});
