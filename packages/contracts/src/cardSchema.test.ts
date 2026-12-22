import { describe, expect, it } from 'vitest';

import { cardSchema } from './cardSchema';

const card = { id: 'card', name: ' Mossfang ', setName: '', collectorNumber: '' };

describe('cardSchema', () => {
  it('trims text and accepts missing set details', () => {
    expect(cardSchema.parse(card)).toMatchObject({ name: 'Mossfang', setName: '' });
  });

  it('requires a name', () => {
    expect(cardSchema.safeParse({ ...card, name: '  ' }).success).toBe(false);
  });

  it('accepts catalog images only from the provider', () => {
    const catalog = {
      provider: 'tcgdex',
      cardId: 'swsh3-136',
      language: 'en',
      imageUrl: 'https://assets.tcgdex.net/en/swsh/swsh3/136',
    };
    const other = { ...catalog, imageUrl: 'https://example.com/tracker' };

    expect(cardSchema.parse({ ...card, catalog })).toMatchObject({ catalog });
    expect(cardSchema.safeParse({ ...card, catalog: other }).success).toBe(false);
  });

  it('accepts a photo only with a usable crop', () => {
    const framing = { zoom: 150, horizontal: 40, vertical: 60 };
    const parse = (zoom: number) =>
      cardSchema.safeParse({
        ...card,
        photo: { assetId: 'asset', framing: { ...framing, zoom } },
      });

    expect(parse(150).data?.photo?.framing).toEqual(framing);
    expect(parse(50).success).toBe(false);
  });
});
