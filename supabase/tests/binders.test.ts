import type { Transaction } from '@electric-sql/pglite';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import type { Binder, BinderCommand } from '@bindercraft/domain';
import {
  applyBinderCommand,
  binderTemplates,
  coverColors,
  createBinder,
  createLeaf,
} from '@bindercraft/domain';

import type { TestDatabase } from '../testing/createTestDatabase';
import { createTestDatabase } from '../testing/createTestDatabase';

const createId = () => crypto.randomUUID();
const template = binderTemplates.find(({ key }) => key === 'compact-4');
if (!template) throw new Error('Expected a template');

const buildBinder = (): Binder =>
  createBinder({ coverColor: 'cobalt', leafCount: 2, name: 'Test', template }, createId);

const placeCard = (binder: Binder, cardId: string, row = 0, column = 0): Binder => ({
  ...binder,
  leaves: binder.leaves.map((leaf, index) =>
    index === 0
      ? {
          ...leaf,
          front: {
            ...leaf.front,
            placements: [
              { id: createId(), type: 'card', position: { row, column }, cardId },
            ],
          },
        }
      : leaf,
  ),
});

let database: TestDatabase;
let owner: string;
let stranger: string;

const save = async (binder: Binder, userId: string | null = owner): Promise<number> =>
  database.runAs(userId, async (transaction) => {
    const { rows } = await transaction.query<{ revision: number }>(
      'select public.save_binder($1::jsonb) as revision',
      [JSON.stringify(binder)],
    );
    return rows[0]?.revision ?? 0;
  });

const count = async (table: string, userId = owner): Promise<number> =>
  database.runAs(userId, async (transaction) => {
    const { rows } = await transaction.query<{ total: number }>(
      `select count(*)::integer as total from public.${table}`,
    );
    return rows[0]?.total ?? 0;
  });

const addCard = async (userId = owner): Promise<string> => {
  const id = createId();
  await database.runAs(userId, (transaction) =>
    transaction.query(
      `insert into public.user_cards (id, name, set_name, collector_number)
       values ($1, 'Card', '', '')`,
      [id],
    ),
  );
  return id;
};

const listLeafIds = async (binder: Binder): Promise<string[]> => {
  const { rows } = await database.admin.query<{ id: string }>(
    'select id from public.binder_leaves where binder_id = $1 order by sort_order',
    [binder.id],
  );
  return rows.map(({ id }) => id);
};

beforeAll(async () => {
  database = await createTestDatabase();
});

beforeEach(async () => {
  owner = await database.addUser();
  stranger = await database.addUser();
});

describe('template versions', () => {
  it('match the domain templates', async () => {
    const { rows } = await database.admin.query(
      `select key, version, row_count as rows, column_count as columns,
              max_leaves as "maxLeaves"
       from public.binder_template_versions order by key`,
    );
    const expected = binderTemplates
      .map(({ geometry, key, maxLeaves, version }) => ({
        key,
        version,
        rows: geometry.rows,
        columns: geometry.columns,
        maxLeaves,
      }))
      .toSorted((first, second) => first.key.localeCompare(second.key));

    expect(rows).toEqual(expected);
  });
});

describe('save_binder', () => {
  it('stores leaves, faces and placements together', async () => {
    const cardId = await addCard();

    expect(await save(placeCard(buildBinder(), cardId))).toBe(1);
    expect(await count('binder_leaves')).toBe(2);
    expect(await count('page_faces')).toBe(4);
    expect(await count('pocket_placements')).toBe(1);
  });

  it('keeps identities when leaves are added, moved and removed', async () => {
    const binder = buildBinder();
    await save(binder);
    const [first, second] = binder.leaves;
    if (!first || !second) throw new Error('Expected leaves');
    const commands: BinderCommand[] = [
      { type: 'addLeaf', leaf: createLeaf(createId) },
      { type: 'moveLeaf', leafId: first.id, toIndex: 2 },
      { type: 'removeLeaf', leafId: second.id, discardContent: false },
    ];
    const edited = commands.reduce(
      (current, command) => applyBinderCommand(current, template, command),
      binder,
    );

    expect(await save({ ...edited, revision: 1 })).toBe(2);
    expect(await listLeafIds(binder)).toEqual(edited.leaves.map(({ id }) => id));
  });

  it('rejects stale revisions without changing anything', async () => {
    const binder = buildBinder();
    await save(binder);
    await save({ ...binder, revision: 1, name: 'Latest' });

    await expect(save({ ...binder, revision: 1, name: 'Stale' })).rejects.toMatchObject({
      code: 'PT409',
    });
    await expect(save({ ...binder, name: 'Recreated' })).rejects.toMatchObject({
      code: 'PT409',
    });
  });

  it('accepts a repeated request once', async () => {
    const binder = buildBinder();
    const edited = { ...binder, revision: 1, name: 'Edited' };

    expect([await save(binder), await save(binder)]).toEqual([1, 1]);
    expect([await save(edited), await save(edited)]).toEqual([2, 2]);
  });

  it('does not recreate a deleted binder', async () => {
    await expect(save({ ...buildBinder(), revision: 3 })).rejects.toMatchObject({
      code: 'PT409',
    });
  });

  it.each([
    ['row', 2, 0],
    ['column', 0, 2],
    ['negative row', -1, 0],
  ])('rejects a pocket outside the template: %s', async (_, row, column) => {
    await expect(
      save(placeCard(buildBinder(), 'sample-1', row, column)),
    ).rejects.toMatchObject({ code: '22023' });
    expect(await count('binders')).toBe(0);
  });

  it('rejects two cards in one pocket', async () => {
    const binder = placeCard(buildBinder(), 'sample-1');
    const [leaf, ...others] = binder.leaves;
    if (!leaf) throw new Error('Expected a leaf');
    const [placement] = leaf.front.placements;
    if (!placement) throw new Error('Expected a placement');
    const placements = [placement, { ...placement, id: createId() }];

    await expect(
      save({
        ...binder,
        leaves: [{ ...leaf, front: { ...leaf.front, placements } }, ...others],
      }),
    ).rejects.toMatchObject({ code: '23505' });
  });

  it('rejects unknown templates, template changes and leaf counts', async () => {
    const binder = buildBinder();
    await expect(save({ ...binder, templateVersion: 9 })).rejects.toThrow('template');
    await expect(save({ ...binder, leaves: [] })).rejects.toThrow('leaf count');
    await save(binder);
    await expect(
      save({ ...binder, revision: 1, templateKey: 'standard-9' }),
    ).rejects.toThrow('Template cannot change');
  });
});

describe('ownership', () => {
  it('hides every record from other accounts', async () => {
    await save(placeCard(buildBinder(), await addCard()));
    const tables = [
      'binders',
      'binder_leaves',
      'page_faces',
      'pocket_placements',
      'user_cards',
    ];

    for (const table of tables) {
      expect(await count(table, stranger)).toBe(0);
      expect(await count(table)).toBeGreaterThan(0);
    }
  });

  it('blocks edits and deletion by another account', async () => {
    const binder = buildBinder();
    await save(binder);

    await expect(save({ ...binder, revision: 1 }, stranger)).rejects.toMatchObject({
      code: 'PT409',
    });
    await expect(save(binder, stranger)).rejects.toMatchObject({ code: 'PT409' });
    await database.runAs(stranger, (transaction) =>
      transaction.query('delete from public.binders where id = $1', [binder.id]),
    );
    expect(await count('binders')).toBe(1);
  });

  it('cannot take over leaves, faces or cards from another account', async () => {
    const victim = buildBinder();
    await save(victim, stranger);
    const [victimLeaf] = victim.leaves;
    const [ownLeaf] = buildBinder().leaves;
    if (!victimLeaf || !ownLeaf) throw new Error('Expected leaves');

    await expect(save({ ...buildBinder(), leaves: [victimLeaf] })).rejects.toMatchObject({
      code: '22023',
    });
    await expect(
      save({ ...buildBinder(), leaves: [{ ...ownLeaf, front: victimLeaf.front }] }),
    ).rejects.toMatchObject({ code: '22023' });
    await expect(
      save(placeCard(buildBinder(), await addCard(stranger))),
    ).rejects.toMatchObject({ code: '22023' });
    expect(await count('binder_leaves', stranger)).toBe(2);
  });

  it.each([
    'select * from public.binders',
    'select * from public.user_cards',
    'select * from public.binder_template_versions',
    `select public.save_binder('{}'::jsonb)`,
  ])('denies visitors: %s', async (statement) => {
    await expect(
      database.runAs(null, (transaction) => transaction.query(statement)),
    ).rejects.toMatchObject({ code: '42501' });
  });

  it.each([
    'update public.binders set revision = 9',
    'delete from public.binder_leaves',
    'insert into public.user_cards (id, owner_id, name, set_name, collector_number) values (gen_random_uuid(), gen_random_uuid(), $$A$$, $$$$, $$$$)',
    'update public.user_cards set owner_id = gen_random_uuid()',
  ])('denies direct writes: %s', async (statement) => {
    const run = (transaction: Transaction) => transaction.query(statement);

    await expect(database.runAs(owner, run)).rejects.toMatchObject({ code: '42501' });
  });

  it('removes all account data with the account', async () => {
    await save(placeCard(buildBinder(), await addCard()));
    await database.admin.query('delete from auth.users where id = $1', [owner]);

    expect(await count('binders')).toBe(0);
    expect(await count('user_cards')).toBe(0);
  });
});

describe('covers', () => {
  const readCover = async (binderId: string) => {
    const { rows } = await database.admin.query<{
      card: string | null;
      color: string;
      title: boolean;
    }>(
      `select cover_card_id as card, cover_color as color, has_cover_title as title
       from public.binders where id = $1`,
      [binderId],
    );
    return rows[0];
  };

  it.each(coverColors)('accepts the %s cover', async (coverColor) => {
    expect(await save({ ...buildBinder(), coverColor })).toBe(1);
  });

  it('stores the featured card and the title choice', async () => {
    const cardId = await addCard();
    const binder = {
      ...placeCard(buildBinder(), cardId),
      coverCardId: cardId,
      hasCoverTitle: false,
    };
    await save(binder);
    expect(await readCover(binder.id)).toMatchObject({ card: cardId, title: false });

    await save({ ...binder, coverCardId: null, hasCoverTitle: true, revision: 1 });
    expect(await readCover(binder.id)).toMatchObject({ card: null, title: true });
  });

  it('features sample cards', async () => {
    const binder = { ...placeCard(buildBinder(), 'sample-1'), coverCardId: 'sample-1' };
    await save(binder);

    expect(await readCover(binder.id)).toMatchObject({ card: 'sample-1' });
  });

  it('drops a featured card that is not in the binder', async () => {
    const cardId = await addCard();
    const binder = { ...placeCard(buildBinder(), cardId), coverCardId: cardId };
    await save(binder);
    await save({ ...placeCard(binder, 'sample-1'), revision: 1 });
    expect(await readCover(binder.id)).toMatchObject({ card: null });

    const other = { ...buildBinder(), coverCardId: await addCard(stranger) };
    await save(other);
    expect(await readCover(other.id)).toMatchObject({ card: null });
  });

  it('keeps the cover when an older tab saves without it', async () => {
    const cardId = await addCard();
    const binder = {
      ...placeCard(buildBinder(), cardId),
      coverCardId: cardId,
      hasCoverTitle: false,
    };
    await save(binder);
    await save({
      ...binder,
      coverCardId: undefined,
      hasCoverTitle: undefined,
      name: 'Renamed',
      revision: 1,
    } as unknown as Binder);

    expect(await readCover(binder.id)).toMatchObject({ card: cardId, title: false });
  });
});
