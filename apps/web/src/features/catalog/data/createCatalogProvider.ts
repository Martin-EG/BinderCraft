import { z } from 'zod';

import type { CatalogCard, CatalogProvider } from '../types/catalog';
import { fillMissingImages } from './fillMissingImages';
import { listNumberSpellings } from './listNumberSpellings';
import { loadImageUrls } from './loadImageUrls';
import { cardPricingSchema, toCatalogPrice } from './toCatalogPrice';

const API_URL = 'https://api.tcgdex.net/v2';
// Pocket cards are digital and cannot be placed in a physical binder.
const DIGITAL_SERIES = 'en/series/tcgp';
const TIMEOUT = 10_000;
const IMAGE_TIMEOUT = 3_000;

const cardListSchema = z.array(
  z.object({
    id: z.string(),
    image: z.string().optional(),
    localId: z.string(),
    name: z.string(),
    price: z.number().optional(),
  }),
);
const setListSchema = z.array(
  z.object({
    cardCount: z.object({ official: z.number() }),
    id: z.string(),
    name: z.string(),
  }),
);
const seriesSchema = z.object({ sets: z.array(z.object({ id: z.string() })) });
const setCardsSchema = z.object({ cards: cardListSchema });

const toCatalogCard = ({
  id,
  image,
  localId,
  name,
}: z.infer<typeof cardListSchema>[number]): CatalogCard => ({
  id,
  imageUrl: image ?? null,
  name,
  number: localId,
  setId: id.slice(0, -(localId.length + 1)),
});

export const createCatalogProvider = (
  request: typeof fetch = (...input) => fetch(...input),
): CatalogProvider => {
  const read = async <Result>(
    path: string,
    schema: z.ZodType<Result>,
    timeout = TIMEOUT,
  ): Promise<Result> => {
    const response = await request(`${API_URL}/${path}`, {
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(timeout),
    });
    if (!response.ok) throw new Error(`Catalog request failed: ${response.status}`);
    return schema.parse(await response.json());
  };

  const listEnglishCards = async (ids: readonly string[]): Promise<CatalogCard[]> => {
    const parameters = new URLSearchParams({ id: `eq:${ids.join('|')}` });
    const path = `en/cards?${parameters}`;
    const cards = await read(path, cardListSchema, IMAGE_TIMEOUT);
    return cards.map(toCatalogCard);
  };

  const getEnglishImages: CatalogProvider['getEnglishImages'] = (cardIds) =>
    loadImageUrls(cardIds, listEnglishCards);

  const listOwnCards: CatalogProvider['listCards'] = async (
    language,
    { name, number, setId },
  ) => {
    if (setId) {
      const path = `${language}/sets/${encodeURIComponent(setId)}`;
      const { cards } = await read(path, setCardsSchema);
      const text = name.toLocaleLowerCase();
      return cards
        .map(toCatalogCard)
        .filter((card) => card.name.toLocaleLowerCase().includes(text));
    }
    // The catalog finds a plain number only in a list of several spellings.
    const parameters = new URLSearchParams(
      number === null
        ? { name }
        : { localId: `eq:${listNumberSpellings(number).join('|')}` },
    );
    const cards = await read(`${language}/cards?${parameters}`, cardListSchema);
    return cards.map(toCatalogCard);
  };

  return {
    getEnglishImages,
    getPrice: async (language, cardId) => {
      const path = `${language}/cards/${encodeURIComponent(cardId)}`;
      const { pricing } = await read(path, cardPricingSchema);
      return toCatalogPrice(pricing);
    },
    listCards: async (language, filter) => {
      const cards = await listOwnCards(language, filter);
      return language === 'es' ? fillMissingImages(cards, getEnglishImages) : cards;
    },
    listSets: async (language) => {
      const [sets, digital] = await Promise.all([
        read(`${language}/sets`, setListSchema),
        read(DIGITAL_SERIES, seriesSchema),
      ]);
      const digitalIds = new Set(digital.sets.map(({ id }) => id));
      return sets
        .filter(({ id }) => !digitalIds.has(id))
        .map(({ cardCount, id, name }) => ({ cardTotal: cardCount.official, id, name }))
        .toReversed();
    },
  };
};
