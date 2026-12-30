import { beforeAll, describe, expect, it } from 'vitest';

import type { TestDatabase } from '../testing/createTestDatabase';
import { createTestDatabase } from '../testing/createTestDatabase';

const REFUSED = { code: '42501' };

let database: TestDatabase;
let owner: string;
let stranger: string;

const addFile = (operation: string, userId = owner) =>
  database.runAs(
    userId,
    (transaction) =>
      transaction.query(
        `insert into storage.objects (bucket_id, name) values ('artwork', $1)`,
        [`${owner}/${crypto.randomUUID()}/original`],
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

  it('refuses copies into another account', async () => {
    await expect(addFile('storage.object.copy', stranger)).rejects.toMatchObject(REFUSED);
  });
});
