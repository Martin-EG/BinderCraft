import { describe, expect, it } from 'vitest';

import { listSnapshots } from './listSnapshots';
import { toBytes } from './testing/createFakeSources';
import { createMemoryArchive } from './testing/createMemoryArchive';

describe('listSnapshots', () => {
  it('lists the newest first and marks those with a manifest', async () => {
    const { archive } = createMemoryArchive();
    for (const key of [
      'snapshots/2027-01-01T00-00-00Z/database.sql.gz.age',
      'snapshots/2027-01-01T00-00-00Z/manifest.json',
      'snapshots/2027-01-02T00-00-00Z/database.sql.gz.age',
      'snapshots/readme.txt',
    ]) {
      await archive.write(key, toBytes('x'));
    }

    const snapshots = await listSnapshots(archive);

    expect(snapshots.map(({ id, isComplete }) => [id, isComplete])).toEqual([
      ['2027-01-02T00-00-00Z', false],
      ['2027-01-01T00-00-00Z', true],
    ]);
  });
});
