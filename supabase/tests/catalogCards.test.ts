import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import type { TestDatabase } from '../testing/createTestDatabase';
import { createTestDatabase } from '../testing/createTestDatabase';

const catalogCard = {
  provider: 'tcgdex',
  cardId: 'swsh3-136',
  language: 'en',
  imageUrl: 'https://assets.tcgdex.net/en/swsh/swsh3/136',
};

let database: TestDatabase;
let owner: string;

const add = (overrides: Record<string, string | null> = {}, id = crypto.randomUUID()) => {
  const { cardId, imageUrl, language, provider } = { ...catalogCard, ...overrides };
  return database.runAs(owner, (transaction) =>
    transaction.query(
      `insert into public.user_cards (id, name, set_name, collector_number,
         catalog_provider, catalog_card_id, catalog_language, catalog_image_url)
       values ($1, 'Furret', 'Darkness Ablaze', '136/189', $2, $3, $4, $5)
       on conflict (id) do nothing`,
      [id, provider, cardId, language, imageUrl],
    ),
  );
};

beforeAll(async () => {
  database = await createTestDatabase();
});
beforeEach(async () => {
  owner = await database.addUser();
});

describe('catalog cards', () => {
  it('stores a reference and safely repeats a save', async () => {
    const id = crypto.randomUUID();
    await add({}, id);
    await add({}, id);
    const { rows } = await database.runAs(owner, (transaction) =>
      transaction.query('select catalog_card_id from public.user_cards'),
    );

    expect(rows).toEqual([{ catalog_card_id: 'swsh3-136' }]);
  });

  it('accepts a printing without an image and a card outside the catalog', async () => {
    await expect(add({ imageUrl: null })).resolves.toBeDefined();
    await expect(
      add({ cardId: null, imageUrl: null, language: null, provider: null }),
    ).resolves.toBeDefined();
  });

  it.each([
    [{ imageUrl: 'https://example.com/tracker' }],
    [{ imageUrl: 'https://assets.tcgdex.net.example.com/card' }],
    [{ provider: 'other' }],
    [{ language: null }],
    [{ cardId: null, language: null, provider: null }],
  ])('rejects %j', async (overrides) => {
    await expect(add(overrides)).rejects.toMatchObject({ code: '23514' });
  });
});
