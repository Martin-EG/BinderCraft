import type { Transaction } from '@electric-sql/pglite';
import { PGlite } from '@electric-sql/pglite';
import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const migrationsPath = fileURLToPath(new URL('../migrations/', import.meta.url));
const stubPath = fileURLToPath(new URL('./authStub.sql', import.meta.url));

export interface TestDatabase {
  readonly admin: PGlite;
  readonly addUser: () => Promise<string>;
  readonly runAs: <Result>(
    userId: string | null,
    run: (transaction: Transaction) => Promise<Result>,
    headers?: Readonly<Record<string, string>>,
  ) => Promise<Result>;
}

export const createTestDatabase = async (): Promise<TestDatabase> => {
  const admin = await PGlite.create();
  await admin.exec(await readFile(stubPath, 'utf8'));
  for (const fileName of (await readdir(migrationsPath)).toSorted()) {
    await admin.exec(await readFile(`${migrationsPath}${fileName}`, 'utf8'));
  }

  return {
    admin,
    addUser: async () => {
      const id = crypto.randomUUID();
      await admin.query('insert into auth.users (id) values ($1)', [id]);
      return id;
    },
    runAs: (userId, run, headers = {}) =>
      admin.transaction(async (transaction) => {
        const claims = userId ? JSON.stringify({ sub: userId }) : '';
        await transaction.query(`select set_config('request.jwt.claims', $1, true)`, [
          claims,
        ]);
        await transaction.query(`select set_config('request.headers', $1, true)`, [
          JSON.stringify(headers),
        ]);
        await transaction.exec(`set local role ${userId ? 'authenticated' : 'anon'}`);
        return run(transaction);
      }),
  };
};
