import { binderTemplates, createBinder } from '@bindercraft/domain';

import type { TestDatabase } from './createTestDatabase';

const createId = () => crypto.randomUUID();

export const createAccountContent = async (database: TestDatabase, name: string) => {
  const template = binderTemplates.find(({ key }) => key === 'compact-4');
  if (!template) throw new Error('Expected a template');
  const userId = await database.addUser();
  const run = async <Row>(sql: string, values: unknown[] = []) =>
    database.runAs(
      userId,
      async (transaction) => (await transaction.query<Row>(sql, values)).rows,
    );

  const assetId = createId();
  await database.admin.query(
    `insert into storage.objects (bucket_id, name)
     values ('artwork', $1 || '/original'), ('artwork', $1 || '/preview')`,
    [`${userId}/${assetId}`],
  );
  const cardId = createId();
  await run(
    `insert into user_cards (id, name, set_name, collector_number, photo_asset_id,
       photo_zoom, photo_horizontal, photo_vertical)
     values ($1, $2, '', '', $3, 100, 50, 50)`,
    [cardId, name, assetId],
  );

  const created = createBinder(
    { coverColor: 'cobalt', leafCount: 1, name, template },
    createId,
  );
  const position = { row: 0, column: 0 };
  const placements = [{ id: createId(), type: 'card' as const, cardId, position }];
  const binder = {
    ...created,
    leaves: created.leaves.map((leaf) => ({
      ...leaf,
      front: { ...leaf.front, placements },
    })),
  };
  await run('select save_binder($1::jsonb)', [JSON.stringify(binder)]);

  const design = {
    id: createId(),
    faceId: binder.leaves[0]?.front.id,
    assetId,
    width: 100,
    height: 100,
    region: [{ row: 1, column: 0 }],
    gapMode: 'compensated',
    zoom: 100,
    horizontal: 50,
    vertical: 50,
    revision: 0,
  };
  await run('select save_face_design($1::jsonb)', [JSON.stringify(design)]);
  const [share] = await run<{ token: string }>('select share_binder($1) as token', [
    binder.id,
  ]);
  if (!share) throw new Error('Expected a link');
  await database.admin.query('insert into inviters values ($1)', [userId]);
  await run('select create_invitation()');

  return { assetId, binder, cardId, design, token: share.token, userId };
};

export type AccountContent = Awaited<ReturnType<typeof createAccountContent>>;
