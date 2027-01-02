import { gzipSync } from 'node:zlib';

import {
  FILE_PREFIX,
  toDatabaseKey,
  toFileKey,
  toManifestKey,
  toSnapshotId,
} from './snapshotKeys';
import type { BackupResult, BackupServices } from './types/backup';
import type { Manifest, StoredFile } from './types/manifest';

const downloadIfPresent = async (
  { database, files }: BackupServices,
  file: StoredFile,
): Promise<Uint8Array | null> => {
  try {
    return await files.download(file);
  } catch (error) {
    // An owner can delete a file while the backup runs.
    const current = await database.listFiles();
    const isSame = ({ bucket, name, version }: StoredFile) =>
      bucket === file.bucket && name === file.name && version === file.version;
    if (current.some(isSame)) throw error;
    return null;
  }
};

export const createBackup = async (services: BackupServices): Promise<BackupResult> => {
  const { archive, database, keyId, seal } = services;
  const createdAt = services.now();
  const id = toSnapshotId(createdAt);

  await archive.write(toDatabaseKey(id), await seal(gzipSync(await database.dump())));

  const stored = new Set(await archive.list(FILE_PREFIX));
  const saved: StoredFile[] = [];
  let copied = 0;
  for (const file of await database.listFiles()) {
    const key = toFileKey(file, keyId);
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
    keyId,
    migrations: await database.listMigrations(),
  };
  const content = new TextEncoder().encode(JSON.stringify(manifest));
  await archive.write(toManifestKey(id), content);
  return { copied, files: saved.length, id };
};
