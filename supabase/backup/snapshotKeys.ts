import type { StoredFile } from './types/manifest';

export const SNAPSHOT_PREFIX = 'snapshots/';
export const FILE_PREFIX = 'files/';

const SNAPSHOT_ID = /^(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})Z$/;

export const toSnapshotId = (date: Date): string =>
  date
    .toISOString()
    .replace(/\.\d{3}Z$/, 'Z')
    .replaceAll(':', '-');

export const toSnapshotDate = (id: string): Date | null => {
  const parts = SNAPSHOT_ID.exec(id);
  if (!parts) return null;
  const [, day, hours, minutes, seconds] = parts;
  return new Date(`${day}T${hours}:${minutes}:${seconds}Z`);
};

export const toDatabaseKey = (id: string): string =>
  `${SNAPSHOT_PREFIX}${id}/database.sql.gz.age`;

export const toManifestKey = (id: string): string =>
  `${SNAPSHOT_PREFIX}${id}/manifest.json`;

// A replaced file or a new encryption key changes the path, so the file is copied again.
export const toFileKey = ({ bucket, name, version }: StoredFile, keyId: string): string =>
  `${FILE_PREFIX}${bucket}/${name}/${version}.${keyId}.age`;
