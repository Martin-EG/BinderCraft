import { describe, expect, it } from 'vitest';

import { readManifest } from './readManifest';
import { toBytes } from './testing/createFakeSources';
import { createMemoryArchive } from './testing/createMemoryArchive';

describe('readManifest', () => {
  it('reads the manifest of a snapshot', async () => {
    const { archive } = createMemoryArchive();
    await archive.write('snapshots/a/manifest.json', toBytes('{"commit":"abc"}'));

    await expect(readManifest(archive, 'a')).resolves.toEqual({ commit: 'abc' });
  });
});
