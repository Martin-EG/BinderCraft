import { gzipSync } from 'node:zlib';

import {
  FILE_PREFIX,
  toDatabaseKey,
  toFileKey,
  toManifestKey,
  toSnapshotId,
} from './snapshotKeys';
import type { Archive } from './types/archive';
import type { Seal } from './types/encryption';
import type { Manifest, StoredFile } from './types/manifest';
import type { Database, FileStore } from './types/sources';

export interface BackupServices {
  readonly archive: Archive;
  readonly commit: string;
  readonly database: Database;
  readonly files: FileStore;
  readonly now: () => Date;
  readonly seal: Seal;
}

export interface BackupResult {
  readonly copied: number;
  readonly files: number;
  readonly id: string;
}

const downloadIfPresent = async (
  { database, files }: BackupServices,
  file: StoredFile,
): Promise<Uint8Array | null> => {
  try {
    return await files.download(file);
  } catch (error) {
    // An owner can delete a file while the backup runs.
    const current = await database.listFiles();
    const key = toFileKey(file);
    if (current.some((candidate) => toFileKey(candidate) === key)) throw error;
    return null;
  }
};

export const createBackup = async (services: BackupServices): Promise<BackupResult> => {
  const { archive, database, seal } = services;
  const createdAt = services.now();
  const id = toSnapshotId(createdAt);

  await archive.write(toDatabaseKey(id), await seal(gzipSync(await database.dump())));

  const stored = new Set(await archive.list(FILE_PREFIX));
  const saved: StoredFile[] = [];
  let copied = 0;
  for (const file of await database.listFiles()) {
    const key = toFileKey(file);
    if (!stored.has(key)) {
      const bytes = await downloadIfPresent(services, file);
      if (!bytes) continue;
      await archive.write(key, await seal(bytes));
      copied += 1;
    }
    saved.push(file);
  }

  const manifest: Manifest = {
    commit: services.commit,
    createdAt: createdAt.toISOString(),
    files: saved,
    migrations: await database.listMigrations(),
  };
  const content = new TextEncoder().encode(JSON.stringify(manifest));
  await archive.write(toManifestKey(id), content);
  return { copied, files: saved.length, id };
};
