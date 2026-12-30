import type { Transaction } from '@electric-sql/pglite';
import { PGlite } from '@electric-sql/pglite';
import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const migrationsPath = fileURLToPath(new URL('../migrations/', import.meta.url));
const stubPath = fileURLToPath(new URL('./authStub.sql', import.meta.url));

export interface TestDatabase {
  readonly admin: PGlite;
  readonly addUser: (invitationCode?: string) => Promise<string>;
  readonly runAs: <Result>(
    userId: string | null,
    run: (transaction: Transaction) => Promise<Result>,
    headers?: Readonly<Record<string, string>>,
    storageOperation?: string,
  ) => Promise<Result>;
}

export const createTestDatabase = async (): Promise<TestDatabase> => {
  const admin = await PGlite.create();
  await admin.exec(await readFile(stubPath, 'utf8'));
  for (const fileName of (await readdir(migrationsPath)).toSorted()) {
    await admin.exec(await readFile(`${migrationsPath}${fileName}`, 'utf8'));
  }

  const createCode = async (): Promise<string | undefined> => {
    const sql = 'insert into invitations default values returning code';
    return (await admin.query<{ code: string }>(sql)).rows[0]?.code;
  };

  return {
    admin,
    addUser: async (invitationCode) => {
      const id = crypto.randomUUID();
      const data = { invitation_code: invitationCode ?? (await createCode()) };
      await admin.query(
        'insert into auth.users (id, raw_user_meta_data) values ($1, $2)',
        [id, JSON.stringify(data)],
      );
      return id;
    },
    runAs: (userId, run, headers = {}, storageOperation = '') =>
      admin.transaction(async (transaction) => {
        const claims = userId ? JSON.stringify({ sub: userId }) : '';
        await transaction.query(`select set_config('request.jwt.claims', $1, true)`, [
          claims,
        ]);
        await transaction.query(`select set_config('request.headers', $1, true)`, [
          JSON.stringify(headers),
        ]);
        await transaction.query(`select set_config('storage.operation', $1, true)`, [
          storageOperation,
        ]);
        await transaction.exec(`set local role ${userId ? 'authenticated' : 'anon'}`);
        return run(transaction);
      }),
  };
};
