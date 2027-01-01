import { describe, expect, it } from 'vitest';

import {
  toDatabaseKey,
  toFileKey,
  toManifestKey,
  toSnapshotDate,
  toSnapshotId,
} from './snapshotKeys';
import { testFile } from './testing/createFakeSources';

describe('snapshotKeys', () => {
  it('names a snapshot after its time and reads the time back', () => {
    const id = toSnapshotId(new Date('2027-01-02T03:04:05.678Z'));

    expect(id).toBe('2027-01-02T03-04-05Z');
    expect(toSnapshotDate(id)).toEqual(new Date('2027-01-02T03:04:05Z'));
  });

  it('ignores other folder names', () => {
    expect(toSnapshotDate('notes')).toBeNull();
  });

  it('builds the keys of a snapshot and of a file version', () => {
    expect(toDatabaseKey('a')).toBe('snapshots/a/database.sql.gz.age');
    expect(toManifestKey('a')).toBe('snapshots/a/manifest.json');
    expect(toFileKey(testFile('u/d/original', 'abc'), 'k1')).toBe(
      'files/artwork/u/d/original/abc.k1.age',
    );
  });
});
