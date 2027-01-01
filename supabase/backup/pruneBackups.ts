import { listSnapshots } from './listSnapshots';
import { readManifest } from './readManifest';
import { FILE_PREFIX, toFileKey } from './snapshotKeys';
import type { Archive } from './types/archive';

// The privacy notice names this period. Change both together.
export const RETENTION_DAYS = 30;

const DAY = 86_400_000;

export interface PruneResult {
  readonly files: number;
  readonly snapshots: number;
}

export const pruneBackups = async (archive: Archive, now: Date): Promise<PruneResult> => {
  const cutoff = now.getTime() - RETENTION_DAYS * DAY;
  const snapshots = await listSnapshots(archive);
  // The newest good copy stays, however old, so failing backups never leave none.
  const newest = snapshots.find((snapshot) => snapshot.isComplete);
  const isKept = ({ date, id }: (typeof snapshots)[number]) =>
    date.getTime() > cutoff || id === newest?.id;

  const referenced = new Set<string>();
  for (const snapshot of snapshots.filter(isKept)) {
    if (!snapshot.isComplete) continue;
    const manifest = await readManifest(archive, snapshot.id);
    for (const file of manifest.files) referenced.add(toFileKey(file));
  }

  const expired = snapshots.filter((snapshot) => !isKept(snapshot));
  for (const snapshot of expired) {
    // The manifest goes first, so a half removed snapshot never looks complete.
    const keys = snapshot.keys.toSorted((key) => (key.endsWith('.json') ? -1 : 1));
    for (const key of keys) await archive.remove(key);
  }

  // Without a complete snapshot, the copied files are the progress of the first one.
  if (!newest) return { files: 0, snapshots: expired.length };
  const unused = (await archive.list(FILE_PREFIX)).filter((key) => !referenced.has(key));
  for (const key of unused) await archive.remove(key);
  return { files: unused.length, snapshots: expired.length };
};
