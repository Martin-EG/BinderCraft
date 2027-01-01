import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { binderTemplates, createBinder } from '@bindercraft/domain';

import type { TestDatabase } from '../testing/createTestDatabase';
import { createTestDatabase } from '../testing/createTestDatabase';

const createId = () => crypto.randomUUID();
const template = binderTemplates.find(({ key }) => key === 'compact-4');
if (!template) throw new Error('Expected a template');

interface SharedRow {
  readonly shared: {
    readonly binder: {
      readonly coverCardId: string | null;
      readonly hasCoverTitle: boolean;
      readonly name: string;
      readonly leaves: readonly unknown[];
    };
    readonly cards: readonly { readonly name: string }[];
    readonly designs: readonly { readonly assetId: string }[];
    readonly previews: readonly { readonly assetId: string; readonly path: string }[];
  } | null;
}

let artId: string;
let binder: ReturnType<typeof createBinder>;
let database: TestDatabase;
let owner: string;
let photoId: string;

const run = <Row>(
  userId: string | null,
  sql: string,
  values: unknown[] = [],
  headers: Record<string, string> = {},
  storageOperation?: string,
) =>
  database.runAs(
    userId,
    async (transaction) => (await transaction.query<Row>(sql, values)).rows,
    headers,
    storageOperation,
  );

const addAsset = async (): Promise<string> => {
  const assetId = createId();
  await database.admin.query(
    `insert into storage.objects (bucket_id, name)
     values ('artwork', $1 || '/original'), ('artwork', $1 || '/preview')`,
    [`${owner}/${assetId}`],
  );
  return assetId;
};
const addCard = async (name: string, assetId: string): Promise<string> => {
  const id = createId();
  await run(
    owner,
    `insert into public.user_cards (id, name, set_name, collector_number,
       photo_asset_id, photo_zoom, photo_horizontal, photo_vertical)
     values ($1, $2, '', '', $3, 100, 50, 50)`,
    [id, name, assetId],
  );
  return id;
};
const saveBinder = (document: object) =>
  run(owner, 'select public.save_binder($1::jsonb)', [JSON.stringify(document)]);
const addDesign = async (faceId: string): Promise<string> => {
  const assetId = await addAsset();
  const design = {
    id: createId(),
    faceId,
    assetId,
    width: 1500,
    height: 1050,
    region: [{ row: 1, column: 0 }],
    gapMode: 'compensated',
    zoom: 100,
    horizontal: 50,
    vertical: 50,
    revision: 0,
  };
  await run(owner, 'select public.save_face_design($1::jsonb)', [JSON.stringify(design)]);
  return assetId;
};
const share = async (userId: string | null = owner): Promise<string> => {
  const [row] = await run<{ token: string }>(
    userId,
    'select public.share_binder($1) as token',
    [binder.id],
  );
  return row?.token ?? '';
};
const view = async (token: string) => {
  const [row] = await run<SharedRow>(
    null,
    'select public.get_shared_binder($1) as shared',
    [token],
  );
  return row?.shared ?? null;
};
const DOWNLOAD = 'storage.object.get_authenticated';
const listFiles = async (headers?: Record<string, string>, operation = DOWNLOAD) => {
  const rows = await run<{ name: string }>(
    null,
    'select name from storage.objects',
    [],
    headers,
    operation,
  );
  return rows.map(({ name }) => name).toSorted();
};
const openPreviews = (token: string) => listFiles({ 'x-share-token': token });
const decide = (action: 'block_binder' | 'unblock_binder') =>
  database.admin.query(`select moderation.${action}($1)`, [binder.id]);
const setActive = (isActive: boolean, userId = owner) =>
  run(
    userId,
    'update public.binder_shares set is_active = $2 where binder_id = $1 returning binder_id',
    [binder.id, isActive],
  );

beforeAll(async () => {
  database = await createTestDatabase();
});
beforeEach(async () => {
  owner = await database.addUser();
  photoId = await addAsset();
  const cardId = await addCard('Placed', photoId);
  await addCard('Unplaced', await addAsset());
  const created = createBinder(
    { coverColor: 'cobalt', leafCount: 2, name: 'Shared', template },
    createId,
  );
  const [first, second] = created.leaves;
  if (!first || !second) throw new Error('Expected two leaves');
  const placement = {
    id: createId(),
    type: 'card' as const,
    cardId,
    position: { row: 0, column: 0 },
  };
  binder = {
    ...created,
    coverCardId: cardId,
    hasCoverTitle: false,
    leaves: [{ ...first, front: { ...first.front, placements: [placement] } }, second],
  };
  await saveBinder(binder);
  artId = await addDesign(first.front.id);
});

describe('share links', () => {
  it('shows one binder with only the cards and artwork placed in it', async () => {
    const token = await share();
    const shared = await view(token);

    expect(token).toMatch(/^[0-9a-f]{64}$/);
    expect(shared?.binder).toMatchObject({
      coverCardId: binder.coverCardId,
      hasCoverTitle: false,
      name: 'Shared',
    });
    expect(shared?.binder.leaves).toHaveLength(2);
    expect(shared?.cards.map(({ name }) => name)).toEqual(['Placed']);
    expect(shared?.designs.map(({ assetId }) => assetId)).toEqual([artId]);
    expect(shared?.designs[0]).not.toHaveProperty('layers');
    expect(shared?.previews.map(({ assetId }) => assetId).toSorted()).toEqual(
      [artId, photoId].toSorted(),
    );
  });

  it('publishes only the active artwork version through copy, undo and redo', async () => {
    const [first, second] = binder.leaves;
    if (!first || !second) throw new Error('Expected two leaves');
    const copy = { ...first.front, id: createId() };
    const [artwork] = await run<{ id: string; revision: number }>(
      owner,
      'select id, revision from public.face_designs where page_face_id = $1',
      [first.front.id],
    );
    if (!artwork) throw new Error('Expected existing artwork');
    const stage = (userId: string, versions = { [artwork.id]: artwork.revision }) =>
      run(userId, 'select public.stage_face_copy($1, $2, $3::jsonb)', [
        first.front.id,
        copy.id,
        JSON.stringify(versions),
      ]);
    await expect(stage(await database.addUser())).rejects.toMatchObject({
      code: '42501',
    });
    await expect(stage(owner, {})).rejects.toMatchObject({ code: 'PT409' });
    await stage(owner);
    const copyArt = await addDesign(copy.id);
    const token = await share();

    expect((await view(token))?.designs.map(({ assetId }) => assetId)).toEqual([artId]);
    expect(await openPreviews(token)).not.toContain(`${owner}/${copyArt}/preview`);
    const readFaces = () =>
      run<{ id: string }>(
        owner,
        'select id from public.page_faces where leaf_id = $1 order by side',
        [first.id],
      );
    expect(await readFaces()).toEqual([{ id: first.back.id }, { id: first.front.id }]);

    const edited = {
      ...binder,
      revision: 1,
      leaves: [{ ...first, front: copy }, second],
    };
    await saveBinder(edited);
    expect(
      await run(owner, 'select public.discard_staged_face_copy($1) as discarded', [
        copy.id,
      ]),
    ).toEqual([{ discarded: false }]);
    expect(await readFaces()).toEqual([{ id: first.back.id }, { id: copy.id }]);
    await expect(
      run(owner, 'delete from public.face_designs where id = $1', [artwork.id]),
    ).rejects.toMatchObject({ code: 'PT409' });
    expect((await view(token))?.designs.map(({ assetId }) => assetId)).toEqual([copyArt]);
    expect(await openPreviews(token)).not.toContain(`${owner}/${artId}/preview`);

    await saveBinder({ ...binder, revision: 2 });
    expect((await view(token))?.designs.map(({ assetId }) => assetId)).toEqual([artId]);

    await saveBinder({ ...edited, revision: 3 });
    expect((await view(token))?.designs.map(({ assetId }) => assetId)).toEqual([copyArt]);
  });

  it('keeps concurrent destination artwork when the staged copy is saved', async () => {
    const [first, second] = binder.leaves;
    if (!first || !second) throw new Error('Expected two leaves');
    const copy = { ...second.back, id: createId() };
    await run(owner, 'select public.stage_face_copy($1, $2, $3::jsonb)', [
      second.back.id,
      copy.id,
      '{}',
    ]);
    const edited = { ...binder, revision: 1, leaves: [first, { ...second, back: copy }] };
    await expect(saveBinder(edited)).rejects.toMatchObject({ code: 'PT409' });

    const copyArt = await addDesign(copy.id);
    const concurrentArt = await addDesign(second.back.id);
    await expect(saveBinder(edited)).rejects.toMatchObject({ code: 'PT409' });

    const discard = (userId: string) =>
      run<{ discarded: boolean }>(
        userId,
        'select public.discard_staged_face_copy($1) as discarded',
        [copy.id],
      );
    expect(await discard(await database.addUser())).toEqual([{ discarded: false }]);
    expect(await discard(owner)).toEqual([{ discarded: true }]);
    expect(await discard(owner)).toEqual([{ discarded: true }]);
    expect(
      await run(owner, 'select id from public.face_designs where page_face_id = $1', [
        copy.id,
      ]),
    ).toEqual([]);
    await expect(saveBinder(edited)).rejects.toMatchObject({ code: 'PT409' });

    const token = await share();
    expect((await view(token))?.designs.map(({ assetId }) => assetId)).toEqual([
      artId,
      concurrentArt,
    ]);
    expect(await openPreviews(token)).not.toContain(`${owner}/${copyArt}/preview`);
  });

  it('opens previews but never originals or unused files', async () => {
    const token = await share();

    expect(await listFiles({ 'x-share-token': token })).toEqual(
      [`${owner}/${artId}/preview`, `${owner}/${photoId}/preview`].toSorted(),
    );
    expect(await listFiles()).toEqual([]);
    expect(await listFiles({ 'x-share-token': 'wrong' })).toEqual([]);
  });

  it('lets visitors download previews but never create links that outlive the share', async () => {
    const headers = { 'x-share-token': await share() };

    expect(await listFiles(headers, 'object.get_authenticated')).toHaveLength(2);
    for (const operation of [
      'storage.object.sign',
      'storage.object.sign_many',
      'storage.object.list',
      'storage.object.copy',
      '',
    ]) {
      expect(await listFiles(headers, operation)).toEqual([]);
    }
  });

  it('hides artwork that belongs to a removed leaf', async () => {
    const token = await share();
    const [, second] = binder.leaves;
    await saveBinder({ ...binder, leaves: [second], revision: 1 });

    expect(await view(token)).toMatchObject({ cards: [], designs: [], previews: [] });
    expect(await listFiles({ 'x-share-token': token })).toEqual([]);
  });

  it('stops while turned off and works again when turned on', async () => {
    const token = await share();
    await setActive(false);
    expect(await view(token)).toBeNull();
    expect(await listFiles({ 'x-share-token': token })).toEqual([]);

    await setActive(true);
    expect(await view(token)).not.toBeNull();
    expect(await openPreviews(token)).toHaveLength(2);
  });

  it('stops the binder and its previews while blocked', async () => {
    const token = await share();
    await decide('block_binder');
    await setActive(true);
    expect(await view(token)).toBeNull();
    expect(await openPreviews(token)).toEqual([]);
    await expect(share()).rejects.toMatchObject({ code: 'PT403' });

    await decide('unblock_binder');
    expect(await openPreviews(token)).toHaveLength(2);
  });

  it('replaces the old link for good', async () => {
    const oldToken = await share();
    await setActive(false);
    const newToken = await share();

    expect(await view(oldToken)).toBeNull();
    expect(await view(newToken)).not.toBeNull();
    expect(await openPreviews(oldToken)).toEqual([]);
    expect(await openPreviews(newToken)).toHaveLength(2);

    await setActive(false);
    await setActive(true);
    expect(await view(oldToken)).toBeNull();
  });

  it('ends when the binder is deleted', async () => {
    const token = await share();
    await run(owner, 'delete from public.binders where id = $1', [binder.id]);

    expect(await view(token)).toBeNull();
    expect(await openPreviews(token)).toEqual([]);
  });

  it('gives nothing to someone who only knows the account identifier', async () => {
    await share();
    const stranger = await database.addUser();
    const sql = `select name from storage.objects where name like $1 || '/%'`;

    for (const userId of [stranger, null]) {
      expect(await run(userId, sql, [owner], {}, DOWNLOAD)).toEqual([]);
    }
  });

  it('keeps control with the owner', async () => {
    await share();
    const stranger = await database.addUser();

    await expect(share(stranger)).rejects.toMatchObject({ code: '42501' });
    await expect(share(null)).rejects.toMatchObject({ code: '42501' });
    expect(await setActive(false, stranger)).toEqual([]);
    expect(await run(stranger, 'select binder_id from public.binder_shares')).toEqual([]);
    await expect(
      run(owner, 'select token_hash from public.binder_shares'),
    ).rejects.toMatchObject({ code: '42501' });
  });

  it('gives visitors no direct access to tables or helpers', async () => {
    const token = await share();

    await expect(run(null, 'select * from public.binders')).rejects.toMatchObject({
      code: '42501',
    });
    await expect(run(null, 'select * from public.binder_shares')).rejects.toMatchObject({
      code: '42501',
    });
    await expect(
      run(null, 'select * from sharing.find_binder($1)', [token]),
    ).rejects.toMatchObject({ code: '42501' });
  });
});
