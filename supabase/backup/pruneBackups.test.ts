import { describe, expect, it } from 'vitest';

import { createBackup } from './createBackup';
import { pruneBackups, RETENTION_DAYS } from './pruneBackups';
import { toSnapshotId } from './snapshotKeys';
import {
  createFakeSources,
  reverse,
  testFile,
  toBytes,
} from './testing/createFakeSources';
import { createMemoryArchive } from './testing/createMemoryArchive';

const DAY = 86_400_000;
const now = new Date('2027-03-01T00:00:00Z');
const daysAgo = (days: number) => new Date(now.getTime() - days * DAY);

const setUp = () => {
  const { archive, objects } = createMemoryArchive();
  const sources = createFakeSources();
  const backUp = (days: number, names: readonly string[]) => {
    sources.state.files = names.map((name) => testFile(name));
    const services = { ...sources, archive, commit: 'abc', keyId: 'k1', seal: reverse };
    return createBackup({ ...services, now: () => daysAgo(days) });
  };
  const has = (part: string) => [...objects.keys()].some((key) => key.includes(part));
  return { archive, backUp, has, objects };
};

describe('pruneBackups', () => {
  it('keeps copies for the published period', () => {
    expect(RETENTION_DAYS).toBe(30);
  });

  it('removes old snapshots and the files that only they used', async () => {
    const { archive, backUp, has } = setUp();
    await backUp(31, ['kept', 'deleted']);
    await backUp(29, ['kept']);

    await expect(pruneBackups(archive, now)).resolves.toEqual({
      files: 1,
      snapshots: 1,
    });

    expect(has(toSnapshotId(daysAgo(31)))).toBe(false);
    expect(has(toSnapshotId(daysAgo(29)))).toBe(true);
    expect(has('deleted')).toBe(false);
    expect(has('kept')).toBe(true);
  });

  it('keeps the newest complete snapshot when later backups failed', async () => {
    const { archive, backUp, has } = setUp();
    await backUp(90, ['older']);
    await backUp(60, ['last']);
    const failed = `snapshots/${toSnapshotId(daysAgo(45))}/database.sql.gz.age`;
    await archive.write(failed, toBytes('x'));

    await expect(pruneBackups(archive, now)).resolves.toEqual({
      files: 1,
      snapshots: 2,
    });

    expect(has(toSnapshotId(daysAgo(60)))).toBe(true);
    expect(has('files/artwork/last/')).toBe(true);
    expect(has(failed)).toBe(false);
  });

  it('keeps the copied files while no backup has finished', async () => {
    const { archive, has } = setUp();
    await archive.write('files/artwork/one/v1.age', toBytes('x'));

    await expect(pruneBackups(archive, now)).resolves.toEqual({
      files: 0,
      snapshots: 0,
    });
    expect(has('files/artwork/one')).toBe(true);
  });

  it('removes nothing when a manifest cannot be read', async () => {
    const { archive, backUp, objects } = setUp();
    await backUp(40, ['one']);
    const { id } = await backUp(1, ['one']);
    objects.set(`snapshots/${id}/manifest.json`, toBytes('broken'));
    const before = objects.size;

    await expect(pruneBackups(archive, now)).rejects.toThrow();
    expect(objects.size).toBe(before);
  });
});
