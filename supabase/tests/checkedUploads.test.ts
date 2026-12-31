import { beforeAll, describe, expect, it } from 'vitest';

import type { TestDatabase } from '../testing/createTestDatabase';
import { createTestDatabase } from '../testing/createTestDatabase';

const REFUSED = { code: '42501' };

let database: TestDatabase;
let owner: string;
let stranger: string;

const addFile = (
  operation: string,
  {
    mimetype = 'image/jpeg',
    userId = owner,
  }: { mimetype?: string | null; userId?: string } = {},
) =>
  database.runAs(
    userId,
    (transaction) =>
      transaction.query(
        `insert into storage.objects (bucket_id, name, metadata)
         values ('artwork', $1, jsonb_build_object('mimetype', $2::text))`,
        [`${owner}/${crypto.randomUUID()}/original`, mimetype],
      ),
    {},
    operation,
  );

beforeAll(async () => {
  database = await createTestDatabase();
  owner = await database.addUser();
  stranger = await database.addUser();
});

describe('files that skip the check', () => {
  it.each([
    '',
    'storage.object.upload',
    'storage.object.upload_update',
    'storage.object.sign_upload_url',
    'storage.object.upload_signed',
    'storage.object.move',
    'storage.tus.upload.create',
    'storage.s3.object.create',
  ])('refuses the operation "%s"', async (operation) => {
    await expect(addFile(operation)).rejects.toMatchObject(REFUSED);
  });

  it('cannot replace the content of a checked file', async () => {
    await database.admin.query(
      `insert into storage.objects (bucket_id, name) values ('artwork', $1)`,
      [`${owner}/${crypto.randomUUID()}/original`],
    );
    const { rows } = await database.runAs(
      owner,
      (transaction) =>
        transaction.query(`update storage.objects set metadata = '{}' returning id`),
      {},
      'storage.object.upload_update',
    );

    expect(rows).toEqual([]);
  });
});

describe('copies of checked files', () => {
  it.each(['storage.object.copy', 'object.copy'])('accepts %s', async (operation) => {
    await expect(addFile(operation)).resolves.toBeDefined();
  });

  it.each(['image/png', 'image/webp'])('accepts the type %s', async (mimetype) => {
    await expect(addFile('storage.object.copy', { mimetype })).resolves.toBeDefined();
  });

  it.each(['text/html', 'application/pdf', 'image/svg+xml', '', null])(
    'refuses a copy that declares the type "%s"',
    async (mimetype) => {
      await expect(addFile('storage.object.copy', { mimetype })).rejects.toMatchObject(
        REFUSED,
      );
    },
  );

  it('refuses copies into another account', async () => {
    await expect(
      addFile('storage.object.copy', { userId: stranger }),
    ).rejects.toMatchObject(REFUSED);
  });
});
