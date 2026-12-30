import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { binderTemplates, createBinder } from '@bindercraft/domain';

import type { TestDatabase } from '../testing/createTestDatabase';
import { createTestDatabase } from '../testing/createTestDatabase';

const createId = () => crypto.randomUUID();
const template = binderTemplates.find(({ key }) => key === 'compact-4');
if (!template) throw new Error('Expected a template');

const LIMIT_REACHED = { code: 'PT413' };
const TOO_MANY = { code: 'PT429' };

let database: TestDatabase;
let owner: string;

const run = <Row>(userId: string | null, sql: string, values: unknown[] = []) =>
  database.runAs(
    userId,
    async (transaction) => (await transaction.query<Row>(sql, values)).rows,
  );
const setAllowance = (column: string, value: number) =>
  database.admin.query(
    `insert into limits.allowances (user_id, ${column}) values ($1, $2)
     on conflict (user_id) do update set ${column} = excluded.${column}`,
    [owner, value],
  );
const addCard = (id = createId(), userId = owner) =>
  run(
    userId,
    `insert into user_cards (id, name, set_name, collector_number)
     values ($1, 'Card', '', '') on conflict (id) do nothing`,
    [id],
  );
const addFile = (size: number | null, userId = owner) =>
  database.runAs(
    userId,
    (transaction) =>
      transaction.query(
        `insert into storage.objects (bucket_id, name, metadata)
         values ('artwork', $1, $2)`,
        [
          `${userId}/${createId()}/preview`,
          JSON.stringify({ mimetype: 'image/jpeg', size: size ?? undefined }),
        ],
      ),
    {},
    'storage.object.copy',
  );
const buildBinder = () =>
  createBinder({ coverColor: 'cobalt', leafCount: 1, name: 'Mine', template }, createId);
const saveBinder = (binder: object) =>
  run(owner, 'select public.save_binder($1::jsonb)', [JSON.stringify(binder)]);
const moveWindow = (table: string) =>
  database.admin.query(
    `update limits.${table} set window_start = now() - interval '61 seconds'`,
  );

beforeAll(async () => {
  database = await createTestDatabase();
});
beforeEach(async () => {
  owner = await database.addUser();
});

describe('account limits', () => {
  it('limits binders, but still saves the ones that exist', async () => {
    await setAllowance('binders', 1);
    const binder = buildBinder();
    await saveBinder(binder);
    await expect(saveBinder(buildBinder())).rejects.toMatchObject(LIMIT_REACHED);

    await setAllowance('binders', 0);
    await expect(
      saveBinder({ ...binder, name: 'Renamed', revision: 1 }),
    ).resolves.toBeDefined();
  });

  it('limits cards for each account and accepts a repeated request', async () => {
    await setAllowance('cards', 1);
    const id = createId();
    await addCard(id);
    await expect(addCard(id)).resolves.toBeDefined();
    await expect(addCard()).rejects.toMatchObject(LIMIT_REACHED);

    const other = await database.addUser();
    await addCard(createId(), other);
    await expect(addCard(createId(), other)).resolves.toBeDefined();
  });

  it('limits designs, but still saves the ones that exist', async () => {
    await setAllowance('designs', 1);
    const binder = buildBinder();
    await saveBinder(binder);
    const addAsset = async () => {
      const assetId = createId();
      await database.admin.query(
        `insert into storage.objects (bucket_id, name)
         values ('artwork', $1 || '/original'), ('artwork', $1 || '/preview')`,
        [`${owner}/${assetId}`],
      );
      return assetId;
    };
    const design = {
      id: createId(),
      faceId: binder.leaves[0]?.front.id,
      assetId: await addAsset(),
      width: 100,
      height: 100,
      region: [{ row: 0, column: 0 }],
      gapMode: 'compensated',
      zoom: 100,
      horizontal: 50,
      vertical: 50,
      revision: 0,
    };
    const save = (value: object) =>
      run(owner, 'select public.save_face_design($1::jsonb)', [JSON.stringify(value)]);
    await save(design);
    const another = {
      ...design,
      id: createId(),
      assetId: await addAsset(),
      region: [{ row: 1, column: 0 }],
    };
    await expect(save(another)).rejects.toMatchObject(LIMIT_REACHED);

    await setAllowance('designs', 0);
    await expect(save({ ...design, revision: 1, zoom: 120 })).resolves.toBeDefined();
  });

  it('stops copies when the storage is full', async () => {
    await setAllowance('storage_bytes', 50_000);
    await addFile(30_000);
    await addFile(30_000);
    await expect(addFile(1)).rejects.toThrow('row-level security');
    await expect(addFile(1, await database.addUser())).resolves.toBeDefined();

    await run(owner, 'delete from storage.objects');
    await expect(addFile(1)).resolves.toBeDefined();
  });

  it('counts tiny files and files without a known size', async () => {
    await setAllowance('storage_bytes', 20_000);
    await addFile(1);
    await addFile(null);

    await expect(addFile(1)).rejects.toThrow('row-level security');
  });

  it('limits changes per minute', async () => {
    await setAllowance('changes_per_minute', 2);
    await addCard();
    await addCard();
    await expect(addCard()).rejects.toMatchObject(TOO_MANY);
    await expect(run(owner, `update user_cards set name = 'New'`)).rejects.toMatchObject(
      TOO_MANY,
    );

    await moveWindow('account_activity');
    await expect(addCard()).resolves.toBeDefined();
  });

  it('limits views of one link per minute', async () => {
    await setAllowance('views_per_minute', 2);
    const share = async () => {
      const binder = buildBinder();
      await saveBinder(binder);
      const sql = 'select public.share_binder($1) as token';
      return (await run<{ token: string }>(owner, sql, [binder.id]))[0]?.token;
    };
    const [first, second] = [await share(), await share()];
    const view = (token?: string) =>
      run<{ shared: object | null }>(
        null,
        'select public.get_shared_binder($1) as shared',
        [token],
      );
    await view(first);
    await view(first);
    await expect(view(first)).rejects.toMatchObject(TOO_MANY);
    expect((await view(second))[0]?.shared).not.toBeNull();
    expect((await view('unknown'))[0]?.shared).toBeNull();

    await moveWindow('share_activity');
    expect((await view(first))[0]?.shared).not.toBeNull();
  });

  it('reports the usage of the own account', async () => {
    await addCard();
    await saveBinder(buildBinder());
    await addFile(30_000);
    const sql = 'select public.get_account_usage() as usage';

    expect(await run(owner, sql)).toEqual([
      {
        usage: {
          binders: { limit: 50, used: 1 },
          cards: { limit: 5000, used: 1 },
          storageBytes: { limit: 250_000_000, used: 30_000 },
        },
      },
    ]);
    await expect(run(null, sql)).rejects.toThrow('permission denied');
  });

  it('keeps the limits out of reach', async () => {
    for (const sql of [
      'select * from limits.allowances',
      'update limits.allowances set binders = 1000',
      'delete from limits.account_activity',
      'select limits.get_storage_bytes(auth.uid())',
      `select sharing.read_binder('token')`,
    ]) {
      await expect(run(owner, sql)).rejects.toThrow('permission denied');
    }
  });
});
