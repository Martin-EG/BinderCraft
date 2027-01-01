import { gunzipSync } from 'node:zlib';

import { listSnapshots } from './listSnapshots';
import { readManifest } from './readManifest';
import { toDatabaseKey, toFileKey } from './snapshotKeys';
import type { Archive } from './types/archive';
import type { Open } from './types/encryption';
import type { Database, FileStore } from './types/sources';

export interface RestoreServices {
  readonly archive: Archive;
  readonly database: Database;
  readonly files: FileStore;
  readonly open: Open;
}

export interface RestoreResult {
  readonly commit: string;
  readonly files: number;
  readonly id: string;
}

const findSnapshot = async (archive: Archive, requested: string): Promise<string> => {
  const complete = (await listSnapshots(archive)).filter((item) => item.isComplete);
  const found =
    requested === 'latest' ? complete[0] : complete.find(({ id }) => id === requested);
  if (!found) throw new Error(`No complete backup matches "${requested}"`);
  return found.id;
};

export const restoreBackup = async (
  { archive, database, files, open }: RestoreServices,
  requested: string,
): Promise<RestoreResult> => {
  // A project with accounts may be in use, and loading a backup empties its tables.
  if ((await database.countUsers()) > 0) {
    throw new Error('The target project has accounts. Restore into a new, empty one.');
  }
  const id = await findSnapshot(archive, requested);
  const manifest = await readManifest(archive, id);
  const applied = new Set(await database.listMigrations());
  const missing = manifest.migrations.filter((version) => !applied.has(version));
  if (missing.length > 0) {
    throw new Error(`Apply these migrations to the target first: ${missing.join(', ')}`);
  }
  const dump = gunzipSync(await open(await archive.read(toDatabaseKey(id))));

  // Files go first: if one fails, the database is still empty and this can run again.
  for (const file of manifest.files) {
    await files.upload(file, await open(await archive.read(toFileKey(file))));
  }
  await database.load(dump);
  return { commit: manifest.commit, files: manifest.files.length, id };
};
