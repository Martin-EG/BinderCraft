import { beforeAll, describe, expect, it } from 'vitest';

import type { AccountContent } from '../testing/createAccountContent';
import { createAccountContent } from '../testing/createAccountContent';
import type { TestDatabase } from '../testing/createTestDatabase';
import { createTestDatabase } from '../testing/createTestDatabase';

// Everything except the system and the parts that Supabase manages, so new schemas count.
const APPLICATION_SCHEMAS = `select oid from pg_namespace
  where nspname !~ '^pg_' and nspname not in ('information_schema', 'auth', 'storage')`;
const DENIED = { code: '42501' };

const ownedTables = [
  { table: 'public.binders', key: 'id', change: 'archived_at', canDelete: true },
  { table: 'public.binder_leaves', key: 'id' },
  { table: 'public.page_faces', key: 'id' },
  { table: 'public.pocket_placements', key: 'id' },
  { table: 'public.face_designs', key: 'id', canDelete: true },
  { table: 'public.user_cards', key: 'id', change: 'name', canDelete: true },
  { table: 'public.binder_shares', key: 'binder_id', change: 'is_active' },
  { table: 'public.invitations', key: 'code', canDelete: true },
  { table: 'public.inviters', key: 'user_id' },
  { table: 'storage.objects', key: 'name', change: 'name', canDelete: true },
].map((rule) => ({ change: null, canDelete: false, ...rule }));

const privateTables = [
  'limits.account_activity',
  'limits.allowances',
  'limits.share_activity',
  'moderation.admins',
  'moderation.decisions',
  'moderation.open_reports',
  'moderation.reports',
  'public.staged_face_copies',
  'waitlist.activity',
  'waitlist.entries',
];
const TEMPLATES = 'public.binder_template_versions';

const accountFunctions = {
  'limits.has_storage_space': 'select limits.has_storage_space()',
  'public.create_invitation': 'select create_invitation()',
  'public.delete_account': 'select delete_account()',
  'public.discard_staged_face_copy': 'select discard_staged_face_copy(gen_random_uuid())',
  'public.get_account_usage': 'select get_account_usage()',
  'public.get_moderation_queue': 'select get_moderation_queue()',
  'public.is_admin': 'select is_admin()',
  'public.moderate_binder': `select moderate_binder(gen_random_uuid(), 'dismiss')`,
  'public.save_binder': `select save_binder('{}')`,
  'public.save_face_design': `select save_face_design('{}')`,
  'public.share_binder': 'select share_binder(gen_random_uuid())',
  'public.stage_face_copy': `select stage_face_copy(gen_random_uuid(), gen_random_uuid(), '{}')`,
};
const visitorFunctions = {
  'public.get_shared_binder': `select get_shared_binder('unknown')`,
  'public.join_waitlist': `select join_waitlist('ana@example.com', 'en', '1')`,
  'public.leave_waitlist': `select leave_waitlist('ana@example.com')`,
  'public.report_shared_binder': `select report_shared_binder('unknown', 'other', '')`,
  'sharing.can_read_preview': `select sharing.can_read_preview('unknown')`,
};
const openFunctions = {
  'public.is_invitation_open': `select is_invitation_open('unknown')`,
};
const privateFunctions = {
  'limits.get_allowance': 'select limits.get_allowance(gen_random_uuid())',
  'limits.get_storage_bytes': 'select limits.get_storage_bytes(gen_random_uuid())',
  'moderation.block_binder': 'select moderation.block_binder(gen_random_uuid())',
  'moderation.close_reports': 'select moderation.close_reports(gen_random_uuid())',
  'moderation.dismiss_reports': 'select moderation.dismiss_reports(gen_random_uuid())',
  'moderation.record_decision': `select moderation.record_decision(gen_random_uuid(), 'block', 0)`,
  'moderation.unblock_binder': 'select moderation.unblock_binder(gen_random_uuid())',
  'public.face_artwork_versions':
    'select public.face_artwork_versions(gen_random_uuid())',
  'sharing.find_binder': `select sharing.find_binder('unknown')`,
  'sharing.list_previews':
    'select sharing.list_previews(gen_random_uuid(), gen_random_uuid())',
  'sharing.read_binder': `select sharing.read_binder('unknown')`,
  'waitlist.count_request': `select waitlist.count_request('join')`,
};
const triggerFunctions = [
  'limits.check_count',
  'limits.count_change',
  'moderation.notify_report',
  'public.guard_historical_face_design',
  'public.use_invitation',
];

let database: TestDatabase;
let owner: AccountContent;
let stranger: AccountContent;

const run = <Row>(userId: string | null, sql: string, values: unknown[] = []) =>
  database.runAs(
    userId,
    async (transaction) => (await transaction.query<Row>(sql, values)).rows,
  );
const listAll = async <Row>(sql: string) => (await database.admin.query<Row>(sql)).rows;
const listKeys = async (userId: string | null, table: string, key: string) =>
  (await run<{ key: string }>(userId, `select ${key} as key from ${table}`)).map(
    (row) => row.key,
  );
const getErrorCode = async (userId: string | null, sql: string) =>
  run(userId, sql).then(
    () => null,
    (error: { code: string }) => error.code,
  );
const readContent = async () =>
  Promise.all(
    ownedTables.map(({ key, table }) =>
      listAll(`select * from ${table} order by ${key}`),
    ),
  );

beforeAll(async () => {
  database = await createTestDatabase();
  owner = await createAccountContent(database, 'Owner');
  stranger = await createAccountContent(database, 'Stranger');
  await database.admin.query('delete from invitations where created_by is null');
});

describe('coverage', () => {
  it('has a rule for every table and view', async () => {
    const rows = await listAll<{ name: string }>(
      `select relnamespace::regnamespace || '.' || relname as name from pg_class
       where relkind in ('r', 'v', 'm', 'p', 'f')
         and relnamespace in (${APPLICATION_SCHEMAS})`,
    );
    const known = [
      ...ownedTables
        .map(({ table }) => table)
        .filter((name) => name !== 'storage.objects'),
      ...privateTables,
      TEMPLATES,
    ];

    expect(rows.map(({ name }) => name).toSorted()).toEqual(known.toSorted());
  });

  it('has a rule for every function', async () => {
    const rows = await listAll<{ name: string }>(
      `select pronamespace::regnamespace || '.' || proname as name from pg_proc
       where pronamespace in (${APPLICATION_SCHEMAS})`,
    );
    const known = [
      ...Object.keys({
        ...accountFunctions,
        ...visitorFunctions,
        ...openFunctions,
        ...privateFunctions,
      }),
      ...triggerFunctions,
    ];

    expect(rows.map(({ name }) => name).toSorted()).toEqual(known.toSorted());
  });

  it('protects every table with row level security', async () => {
    const rows = await listAll(
      `select relname from pg_class
       where relkind in ('r', 'p') and not relrowsecurity
         and relnamespace in (${APPLICATION_SCHEMAS})`,
    );

    expect(rows).toEqual([]);
  });

  it('keeps every bucket private', async () => {
    expect(await listAll('select id, public from storage.buckets')).toEqual([
      { id: 'artwork', public: false },
    ]);
  });
});

describe('tables of an account', () => {
  it.each(ownedTables)('shows $table only to its owner', async ({ key, table }) => {
    const mine = await listKeys(owner.userId, table, key);
    const theirs = await listKeys(stranger.userId, table, key);
    const all = await listAll<{ key: string }>(`select ${key} as key from ${table}`);

    expect(mine).not.toEqual([]);
    expect(theirs).not.toEqual([]);
    expect([...mine, ...theirs].toSorted()).toEqual(all.map((row) => row.key).toSorted());
  });

  it.each(ownedTables)('hides $table from visitors', async ({ key, table }) => {
    const reading = listKeys(null, table, key);

    if (table === 'storage.objects') expect(await reading).toEqual([]);
    else await expect(reading).rejects.toMatchObject(DENIED);
  });

  it.each(ownedTables)(
    'lets nobody else change $table',
    async ({ canDelete, change, key, table }) => {
      const before = await readContent();
      const [target] = await listKeys(owner.userId, table, key);
      const update = `update ${table} set ${change ?? key} = ${change ?? key}
        where ${key}::text = '${target}' returning ${key}`;
      const remove = `delete from ${table} where ${key}::text = '${target}' returning ${key}`;

      if (change) expect(await run(stranger.userId, update)).toEqual([]);
      else await expect(run(stranger.userId, update)).rejects.toMatchObject(DENIED);
      if (canDelete) expect(await run(stranger.userId, remove)).toEqual([]);
      else await expect(run(stranger.userId, remove)).rejects.toMatchObject(DENIED);

      const visitorCodes = [
        await getErrorCode(null, update),
        await getErrorCode(null, remove),
      ];
      const expected = table === 'storage.objects' ? null : DENIED.code;
      expect(visitorCodes).toEqual([expected, expected]);
      expect(await readContent()).toEqual(before);
    },
  );

  it('adds nothing in the name of another account', async () => {
    const card = `insert into user_cards (id, name, set_name, collector_number, owner_id)
      values (gen_random_uuid(), 'Card', '', '', '${owner.userId}')`;
    const file = `insert into storage.objects (bucket_id, name)
      values ('artwork', '${owner.userId}/${crypto.randomUUID()}/preview')`;

    for (const userId of [stranger.userId, null]) {
      for (const sql of [card, file]) {
        await expect(run(userId, sql)).rejects.toMatchObject(DENIED);
      }
    }
  });
});

describe('tables without an owner', () => {
  it('shows templates to accounts and lets nobody change them', async () => {
    expect(await run(owner.userId, `select key from ${TEMPLATES}`)).not.toEqual([]);
    await expect(run(null, `select key from ${TEMPLATES}`)).rejects.toMatchObject(DENIED);
    for (const userId of [owner.userId, null]) {
      for (const sql of [
        `update ${TEMPLATES} set key = key`,
        `delete from ${TEMPLATES}`,
      ]) {
        await expect(run(userId, sql)).rejects.toMatchObject(DENIED);
      }
    }
  });

  it.each(privateTables)('keeps %s from accounts and visitors', async (table) => {
    for (const userId of [owner.userId, null]) {
      for (const sql of [`select * from ${table}`, `delete from ${table}`]) {
        await expect(run(userId, sql)).rejects.toMatchObject(DENIED);
      }
    }
  });
});

describe('functions', () => {
  const visitorOnly = Object.entries(visitorFunctions);
  const accountOnly = Object.entries(accountFunctions);

  it.each(accountOnly)('refuses visitors in %s', async (_, sql) => {
    await expect(run(null, sql)).rejects.toThrow('permission denied');
  });

  it.each(visitorOnly)('refuses accounts in %s', async (_, sql) => {
    await expect(run(owner.userId, sql)).rejects.toThrow('permission denied');
    await expect(run(null, sql)).resolves.toBeDefined();
  });

  it.each(Object.entries(privateFunctions))('refuses everyone in %s', async (_, sql) => {
    for (const userId of [owner.userId, null]) {
      await expect(run(userId, sql)).rejects.toThrow('permission denied');
    }
  });

  it.each(triggerFunctions)('lets nobody call %s', async (name) => {
    const [row] = await listAll(
      `select has_function_privilege('anon', '${name}()', 'execute') as visitor,
         has_function_privilege('authenticated', '${name}()', 'execute') as account`,
    );

    expect(row).toEqual({ account: false, visitor: false });
  });

  it('tells everyone only whether an invitation is open', async () => {
    for (const userId of [owner.userId, null]) {
      expect(await run(userId, openFunctions['public.is_invitation_open'])).toEqual([
        { is_invitation_open: false },
      ]);
    }
  });

  it('never changes the content of another account', async () => {
    const before = await readContent();
    const { binder, design } = owner;
    const attempts: [string, unknown][] = [
      ['select save_binder($1)', { ...binder, name: 'Taken' }],
      ['select save_binder($1)', { ...binder, name: 'Taken', revision: 1 }],
      ['select save_binder($1)', { ...binder, name: 'Taken', revision: null }],
      ['select save_face_design($1)', design],
      ['select save_face_design($1)', { ...design, revision: 1 }],
      [
        'select save_face_design($1)',
        {
          ...design,
          faceId: stranger.design.faceId,
          assetId: stranger.assetId,
          revision: 1,
        },
      ],
      [
        'select save_binder($1)',
        { ...stranger.binder, leaves: binder.leaves, revision: 1 },
      ],
    ];

    for (const [sql, document] of attempts) {
      await expect(
        run(stranger.userId, sql, [JSON.stringify(document)]),
      ).rejects.toThrow();
    }
    await expect(
      run(stranger.userId, 'select share_binder($1)', [binder.id]),
    ).rejects.toMatchObject(DENIED);
    expect(await readContent()).toEqual(before);
  });

  it('measures and deletes only the own account', async () => {
    const guest = await database.addUser();
    const before = await readContent();

    expect(await run(guest, 'select get_account_usage() as usage')).toMatchObject([
      { usage: { binders: { used: 0 }, cards: { used: 0 }, storageBytes: { used: 0 } } },
    ]);
    await run(guest, 'select delete_account()');
    expect(await readContent()).toEqual(before);
  });
});
