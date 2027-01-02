import type { StoredFile } from '../types/manifest';
import type { Database, FileStore } from '../types/sources';

export const testFile = (name: string, version = 'v1'): StoredFile => ({
  bucket: 'artwork',
  name,
  type: 'image/png',
  version,
});

export const toBytes = (text: string): Uint8Array => new TextEncoder().encode(text);

// Stands in for encryption, so tests can read what reached the archive.
export const reverse = async (bytes: Uint8Array): Promise<Uint8Array> =>
  bytes.toReversed();

export const createFakeSources = (initial: readonly StoredFile[] = []) => {
  const state = {
    files: [...initial],
    loaded: [] as string[],
    migrations: ['1', '2'],
    uploads: [] as string[],
    users: 0,
  };
  const database: Database = {
    countUsers: async () => state.users,
    dump: async () => toBytes('copy rows'),
    listFiles: async () => [...state.files],
    listMigrations: async () => state.migrations,
    load: async (dump) => {
      state.loaded.push(new TextDecoder().decode(dump));
    },
  };
  const files: FileStore = {
    download: async ({ name }) => toBytes(`content of ${name}`),
    upload: async ({ name }, bytes) => {
      state.uploads.push(`${name}: ${new TextDecoder().decode(bytes)}`);
    },
  };
  return { database, files, state };
};
