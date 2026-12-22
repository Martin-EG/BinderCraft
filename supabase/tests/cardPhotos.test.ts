import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import type { TestDatabase } from '../testing/createTestDatabase';
import { createTestDatabase } from '../testing/createTestDatabase';

let cardId: string;
let database: TestDatabase;
let owner: string;
let stranger: string;

const run = (sql: string, values: unknown[] = [], userId = owner) =>
  database.runAs(userId, (transaction) => transaction.query(sql, values));

const placeCard = async () => {
  const [binderId, leafId, faceId] = Array.from({ length: 3 }, () => crypto.randomUUID());
  await database.admin.query(
    `insert into binders (id, owner_id, name, template_key, template_version,
       cover_color, revision, content_hash)
     values ($1, $2, 'Test', 'compact-4', 1, 'cobalt', 1, '')`,
    [binderId, owner],
  );
  await database.admin.query(
    'insert into binder_leaves (id, binder_id, sort_order) values ($1, $2, 0)',
    [leafId, binderId],
  );
  await database.admin.query(
    `insert into page_faces (id, leaf_id, side) values ($1, $2, 'front')`,
    [faceId, leafId],
  );
  await database.admin.query(
    `insert into pocket_placements (id, page_face_id, row_index, column_index, user_card_id)
     values (gen_random_uuid(), $1, 0, 0, $2)`,
    [faceId, cardId],
  );
};

beforeAll(async () => {
  database = await createTestDatabase();
});
beforeEach(async () => {
  owner = await database.addUser();
  stranger = await database.addUser();
  cardId = crypto.randomUUID();
  await run(
    `insert into public.user_cards (id, name, set_name, collector_number, game,
       photo_asset_id, photo_zoom, photo_horizontal, photo_vertical)
     values ($1, 'Card', '', '', 'Pokémon', gen_random_uuid(), 150, 40, 60)`,
    [cardId],
  );
});

describe('card photos', () => {
  it('lets owners change details and remove the photo', async () => {
    const { rows } = await run(
      `update public.user_cards set name = 'New', photo_asset_id = null, photo_zoom = null,
         photo_horizontal = null, photo_vertical = null
       where id = $1 returning name, photo_asset_id`,
      [cardId],
    );

    expect(rows).toEqual([{ name: 'New', photo_asset_id: null }]);
  });

  it('hides changes and deletion from other accounts', async () => {
    const change = await run(
      'update public.user_cards set name = $1',
      ['Mine'],
      stranger,
    );
    const removal = await run('delete from public.user_cards', [], stranger);

    expect([change.affectedRows, removal.affectedRows]).toEqual([0, 0]);
  });

  it.each([
    'photo_zoom = null',
    'photo_zoom = 99',
    'photo_horizontal = 101',
    `game = ' Pokémon'`,
  ])('rejects %s', async (change) => {
    await expect(run(`update public.user_cards set ${change}`)).rejects.toMatchObject({
      code: '23514',
    });
  });

  it('keeps the owner and catalog identity fixed', async () => {
    for (const change of ['owner_id = gen_random_uuid()', `catalog_card_id = 'other'`]) {
      await expect(run(`update public.user_cards set ${change}`)).rejects.toMatchObject({
        code: '42501',
      });
    }
  });

  it('deletes a card only when no binder uses it', async () => {
    const remove = () => run('delete from public.user_cards where id = $1', [cardId]);
    await placeCard();
    await expect(remove()).rejects.toMatchObject({ code: '23503' });

    await database.admin.query('delete from pocket_placements where user_card_id = $1', [
      cardId,
    ]);
    expect((await remove()).affectedRows).toBe(1);
  });
});
