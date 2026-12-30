import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { binderTemplates, createBinder } from '@bindercraft/domain';

import type { TestDatabase } from '../testing/createTestDatabase';
import { createTestDatabase } from '../testing/createTestDatabase';

const createId = () => crypto.randomUUID();
const template = binderTemplates.find(({ key }) => key === 'compact-4');
if (!template) throw new Error('Expected a template');

let database: TestDatabase;
let owner: string;
let stranger: string;

const run = <Row>(userId: string | null, sql: string, values: unknown[] = []) =>
  database.runAs(
    userId,
    async (transaction) => (await transaction.query<Row>(sql, values)).rows,
  );

const addBinder = async (userId: string) => {
  const binder = createBinder(
    { coverColor: 'cobalt', leafCount: 2, name: 'Art', template },
    createId,
  );
  await run(userId, 'select public.save_binder($1::jsonb)', [JSON.stringify(binder)]);
  const [leaf] = binder.leaves;
  if (!leaf) throw new Error('Expected a leaf');
  return { binder, faceId: leaf.front.id };
};

const ADD_FILE = `insert into storage.objects (bucket_id, name) values ('artwork', $1)`;
const upload = (name: string) => database.admin.query(ADD_FILE, [name]);
const copyFile = (userId: string | null, name: string) =>
  database.runAs(
    userId,
    (transaction) =>
      transaction.query(
        `insert into storage.objects (bucket_id, name, metadata)
         values ('artwork', $1, '{"mimetype":"image/jpeg"}')`,
        [name],
      ),
    {},
    'storage.object.copy',
  );

const addAsset = async (userId: string): Promise<string> => {
  const assetId = createId();
  await upload(`${userId}/${assetId}/original`);
  await upload(`${userId}/${assetId}/preview`);
  return assetId;
};

const buildDesign = (faceId: string, assetId: string) => ({
  id: createId(),
  faceId,
  assetId,
  width: 1500,
  height: 1050,
  region: [
    { row: 0, column: 0 },
    { row: 0, column: 1 },
  ],
  gapMode: 'compensated',
  zoom: 100,
  horizontal: 50,
  vertical: 50,
  revision: 0,
});

const save = async (design: object, userId: string | null = owner) => {
  const [row] = await run<{ revision: number }>(
    userId,
    'select public.save_face_design($1::jsonb) as revision',
    [JSON.stringify(design)],
  );
  return row?.revision;
};

const listDesigns = (userId = owner) => run(userId, 'select * from public.face_designs');

beforeAll(async () => {
  database = await createTestDatabase();
});

beforeEach(async () => {
  owner = await database.addUser();
  stranger = await database.addUser();
});

describe('save_face_design', () => {
  it('creates, edits and safely repeats a save', async () => {
    const { faceId } = await addBinder(owner);
    const design = buildDesign(faceId, await addAsset(owner));
    const edited = { ...design, revision: 1, zoom: 200 };

    expect([await save(design), await save(design)]).toEqual([1, 1]);
    expect([await save(edited), await save(edited)]).toEqual([2, 2]);
    expect(await listDesigns()).toMatchObject([{ page_face_id: faceId, zoom: 200 }]);
  });

  it('rejects edits based on an old revision', async () => {
    const { faceId } = await addBinder(owner);
    const design = buildDesign(faceId, await addAsset(owner));
    await save(design);
    await save({ ...design, revision: 1, zoom: 200 });

    await expect(save({ ...design, revision: 1, zoom: 300 })).rejects.toMatchObject({
      code: 'PT409',
    });
    await expect(save({ ...design, zoom: 300 })).rejects.toMatchObject({ code: 'PT409' });
  });

  it.each([
    ['empty', []],
    ['outside', [{ row: 2, column: 0 }]],
    [
      'repeated',
      [
        { row: 0, column: 0 },
        { row: 0, column: 0 },
      ],
    ],
  ])('rejects an %s region', async (_, region) => {
    const { faceId } = await addBinder(owner);
    const design = buildDesign(faceId, await addAsset(owner));

    await expect(save({ ...design, region })).rejects.toThrow('Invalid region');
  });

  it('does not bring back a deleted design', async () => {
    const { faceId } = await addBinder(owner);
    const design = buildDesign(faceId, await addAsset(owner));

    await expect(save({ ...design, revision: 2 })).rejects.toMatchObject({
      code: 'PT409',
    });
  });

  it('requires both uploaded files', async () => {
    const { faceId } = await addBinder(owner);
    const assetId = createId();
    await upload(`${owner}/${assetId}/original`);

    await expect(save(buildDesign(faceId, assetId))).rejects.toThrow('not uploaded');
  });
});

describe('several designs on one page', () => {
  const lowerRow = [
    { row: 1, column: 0 },
    { row: 1, column: 1 },
  ];

  it('stores separate pockets and removes one design alone', async () => {
    const { faceId } = await addBinder(owner);
    const first = buildDesign(faceId, await addAsset(owner));
    const second = { ...buildDesign(faceId, await addAsset(owner)), region: lowerRow };
    await save(first);
    await save(second);
    expect(await listDesigns()).toHaveLength(2);

    await run(owner, 'delete from public.face_designs where id = $1', [first.id]);
    expect(await listDesigns()).toMatchObject([{ id: second.id }]);
  });

  it('never prints two designs in one pocket', async () => {
    const { faceId } = await addBinder(owner);
    const first = buildDesign(faceId, await addAsset(owner));
    const second = { ...buildDesign(faceId, await addAsset(owner)), region: lowerRow };
    await save(first);
    await save(second);
    const region = [...lowerRow, { row: 0, column: 1 }];

    await expect(save({ ...second, region, revision: 1 })).rejects.toMatchObject({
      code: 'PT409',
    });
  });

  it('allows the same pockets on another page', async () => {
    const { binder, faceId } = await addBinder(owner);
    const otherFace = binder.leaves[0]?.back.id ?? '';
    await save(buildDesign(faceId, await addAsset(owner)));

    expect(await save(buildDesign(otherFace, await addAsset(owner)))).toBe(1);
  });

  it('cannot move a design to another page', async () => {
    const { binder, faceId } = await addBinder(owner);
    const design = buildDesign(faceId, await addAsset(owner));
    await save(design);
    const moved = { ...design, faceId: binder.leaves[0]?.back.id, revision: 1 };

    await expect(save(moved)).rejects.toMatchObject({ code: 'PT409' });
  });

  it('accepts a client that sends no design id', async () => {
    const { faceId } = await addBinder(owner);
    await save({ ...buildDesign(faceId, await addAsset(owner)), id: undefined });

    expect(await listDesigns()).toMatchObject([{ id: faceId, page_face_id: faceId }]);
  });
});

describe('design lifetime', () => {
  it('survives an undone leaf removal and ends with its binder', async () => {
    const { binder, faceId } = await addBinder(owner);
    await save(buildDesign(faceId, await addAsset(owner)));
    const saveBinder = (document: object) =>
      run(owner, 'select public.save_binder($1::jsonb)', [JSON.stringify(document)]);
    await saveBinder({ ...binder, revision: 1, leaves: binder.leaves.slice(1) });
    await saveBinder({ ...binder, revision: 2 });
    expect(await listDesigns()).toHaveLength(1);

    await run(owner, 'delete from public.binders where id = $1', [binder.id]);
    expect(await listDesigns()).toHaveLength(0);
  });
});

describe('ownership', () => {
  it('hides and protects designs from other accounts', async () => {
    const { faceId } = await addBinder(owner);
    const design = buildDesign(faceId, await addAsset(owner));
    await save(design);

    expect(await listDesigns(stranger)).toEqual([]);
    await run(stranger, 'delete from public.face_designs');
    expect(await listDesigns()).toHaveLength(1);
    await expect(
      save(buildDesign(faceId, await addAsset(stranger)), stranger),
    ).rejects.toThrow('Unknown page');
  });

  it('cannot use an image from another account', async () => {
    const { faceId } = await addBinder(owner);

    await expect(save(buildDesign(faceId, await addAsset(stranger)))).rejects.toThrow(
      'not uploaded',
    );
  });

  it('keeps files in their owner folder', async () => {
    await addAsset(owner);
    expect(await run(owner, 'select * from storage.objects')).toHaveLength(2);
    expect(await run(stranger, 'select * from storage.objects')).toEqual([]);
    await run(stranger, 'delete from storage.objects');
    expect(await run(owner, 'select * from storage.objects')).toHaveLength(2);

    for (const [userId, name] of [
      [stranger, `${owner}/${createId()}/original`],
      [owner, `${owner}/${createId()}/other`],
      [owner, `${owner}/original`],
      [null, `${owner}/${createId()}/original`],
    ] as const) {
      await expect(copyFile(userId, name)).rejects.toMatchObject({ code: '42501' });
    }
  });

  it.each([
    [null, 'select * from public.face_designs'],
    [null, `select public.save_face_design('{}'::jsonb)`],
    ['owner', 'update public.face_designs set zoom = 100'],
  ])('denies %s: %s', async (role, statement) => {
    await expect(run(role ? owner : null, statement)).rejects.toMatchObject({
      code: '42501',
    });
  });
});
