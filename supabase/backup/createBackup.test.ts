import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';

import { createBackup } from './createBackup';
import { readManifest } from './readManifest';
import { createFakeSources, reverse, testFile } from './testing/createFakeSources';
import { createMemoryArchive } from './testing/createMemoryArchive';

const setUp = (names: readonly string[]) => {
  const { archive, objects } = createMemoryArchive();
  const sources = createFakeSources(names.map((name) => testFile(name)));
  let day = 1;
  const services = {
    ...sources,
    archive,
    commit: 'abc',
    keyId: 'k1',
    now: () => new Date(Date.UTC(2027, 0, day++)),
    seal: reverse,
  };
  return { archive, objects, services, sources };
};

const decode = (bytes: Uint8Array | undefined) => new TextDecoder().decode(bytes);

describe('createBackup', () => {
  it('stores the sealed database, files and manifest', async () => {
    const { archive, objects, services } = setUp(['one']);

    const result = await createBackup(services);

    expect(result).toEqual({ copied: 1, files: 1, id: '2027-01-01T00-00-00Z' });
    const dump = objects.get(`snapshots/${result.id}/database.sql.gz.age`) ?? [];
    expect(decode(gunzipSync(new Uint8Array([...dump].toReversed())))).toBe('copy rows');
    const file = objects.get('files/artwork/one/v1.k1.age') ?? [];
    expect(decode(new Uint8Array([...file].toReversed()))).toBe('content of one');
    await expect(readManifest(archive, result.id)).resolves.toEqual({
      commit: 'abc',
      createdAt: '2027-01-01T00:00:00.000Z',
      files: [testFile('one')],
      keyId: 'k1',
      migrations: ['1', '2'],
    });
  });

  it('copies only new files and new versions', async () => {
    const { services, sources } = setUp(['one', 'two']);
    await createBackup(services);
    sources.state.files = [testFile('one'), testFile('two', 'v2')];

    await expect(createBackup(services)).resolves.toMatchObject({
      copied: 1,
      files: 2,
    });
  });

  it('copies every file again after the encryption key changes', async () => {
    const { objects, services } = setUp(['one']);
    await createBackup(services);

    await expect(createBackup({ ...services, keyId: 'k2' })).resolves.toMatchObject({
      copied: 1,
    });
    expect(objects.has('files/artwork/one/v1.k2.age')).toBe(true);
  });

  it('leaves out a file that is deleted while the backup runs', async () => {
    const { services, sources } = setUp(['one']);
    services.files = {
      ...sources.files,
      download: async () => {
        sources.state.files = [];
        throw new Error('Object not found');
      },
    };

    await expect(createBackup(services)).resolves.toMatchObject({ files: 0 });
  });

  it('fails without a manifest when an existing file cannot be read', async () => {
    const { objects, services, sources } = setUp(['one']);
    services.files = {
      ...sources.files,
      download: async () => {
        throw new Error('Storage is down');
      },
    };

    await expect(createBackup(services)).rejects.toThrow('Storage is down');
    expect([...objects.keys()].some((key) => key.endsWith('.json'))).toBe(false);
  });
});
