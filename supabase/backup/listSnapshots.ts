import { SNAPSHOT_PREFIX, toManifestKey, toSnapshotDate } from './snapshotKeys';
import type { Archive } from './types/archive';

export interface Snapshot {
  readonly date: Date;
  readonly id: string;
  readonly isComplete: boolean;
  readonly keys: readonly string[];
}

// Newest first. A snapshot is complete once its manifest, written last, exists.
export const listSnapshots = async (archive: Archive): Promise<readonly Snapshot[]> => {
  const keys = await archive.list(SNAPSHOT_PREFIX);
  const grouped = Map.groupBy(
    keys,
    (key) => key.slice(SNAPSHOT_PREFIX.length).split('/')[0] ?? '',
  );
  return [...grouped]
    .flatMap(([id, snapshotKeys]) => {
      const date = toSnapshotDate(id);
      if (!date) return [];
      const isComplete = snapshotKeys.includes(toManifestKey(id));
      return [{ date, id, isComplete, keys: snapshotKeys }];
    })
    .toSorted((first, second) => second.date.getTime() - first.date.getTime());
};
