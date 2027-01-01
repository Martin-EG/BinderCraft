import type { Run } from './createRunner';
import {
  APP_SCHEMAS,
  AUTH_TABLES,
  COUNT_USERS,
  LIST_FILES,
  LIST_MIGRATIONS,
  PREPARE_LOAD,
} from './databaseQueries';
import type { StoredFile } from './types/manifest';
import type { Database } from './types/sources';

const FAIL_FAST = ['--no-psqlrc', '--set=ON_ERROR_STOP=1'];

export const createDatabase = (run: Run): Database => {
  const query = async (sql: string): Promise<string> => {
    const args = [...FAIL_FAST, '--tuples-only', '--no-align', `--command=${sql}`];
    return (await run('psql', args)).toString().trim();
  };

  return {
    countUsers: async () => Number(await query(COUNT_USERS)),
    dump: () => {
      const tables = [...APP_SCHEMAS.map((schema) => `${schema}.*`), ...AUTH_TABLES];
      const args = tables.map((table) => `--table=${table}`);
      return run('pg_dump', ['--data-only', '--no-owner', '--no-privileges', ...args]);
    },
    listFiles: async () => JSON.parse(await query(LIST_FILES)) as StoredFile[],
    listMigrations: async () => JSON.parse(await query(LIST_MIGRATIONS)) as string[],
    load: async (dump) => {
      const input = Buffer.concat([Buffer.from(PREPARE_LOAD), dump]);
      await run('psql', [...FAIL_FAST, '--single-transaction', '--quiet'], input);
    },
  };
};
