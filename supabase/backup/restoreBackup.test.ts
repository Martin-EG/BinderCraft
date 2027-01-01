import { describe, expect, it } from 'vitest';

import { createBackup } from './createBackup';
import { restoreBackup } from './restoreBackup';
import { createFakeSources, reverse, testFile } from './testing/createFakeSources';
import { createMemoryArchive } from './testing/createMemoryArchive';

const setUp = async () => {
  const { archive } = createMemoryArchive();
  const source = createFakeSources([testFile('one')]);
  const backup = { ...source, archive, commit: 'abc', keyId: 'k1', seal: reverse };
  await createBackup({ ...backup, now: () => new Date('2027-01-01T00:00:00Z') });
  await createBackup({ ...backup, now: () => new Date('2027-01-02T00:00:00Z') });
  const target = createFakeSources();
  return { services: { ...target, archive, open: reverse }, state: target.state };
};

describe('restoreBackup', () => {
  it('uploads the files and loads the latest database', async () => {
    const { services, state } = await setUp();

    await expect(restoreBackup(services, 'latest')).resolves.toEqual({
      commit: 'abc',
      files: 1,
      id: '2027-01-02T00-00-00Z',
    });
    expect(state.uploads).toEqual(['one: content of one']);
    expect(state.loaded).toEqual(['copy rows']);
  });

  it('restores a chosen snapshot', async () => {
    const { services } = await setUp();

    await expect(restoreBackup(services, '2027-01-01T00-00-00Z')).resolves.toMatchObject({
      id: '2027-01-01T00-00-00Z',
    });
  });

  it('refuses a project that has accounts', async () => {
    const { services, state } = await setUp();
    state.users = 1;

    await expect(restoreBackup(services, 'latest')).rejects.toThrow('has accounts');
    expect(state.uploads).toEqual([]);
    expect(state.loaded).toEqual([]);
  });

  it('refuses an unknown snapshot', async () => {
    const { services } = await setUp();

    await expect(restoreBackup(services, 'nope')).rejects.toThrow('No complete backup');
  });

  it('names the migrations that the target lacks', async () => {
    const { services, state } = await setUp();
    state.migrations = ['1'];

    await expect(restoreBackup(services, 'latest')).rejects.toThrow('first: 2');
    expect(state.uploads).toEqual([]);
  });

  it('leaves the database empty when a file cannot be uploaded', async () => {
    const { services, state } = await setUp();
    services.files = {
      ...services.files,
      upload: async () => {
        throw new Error('No space');
      },
    };

    await expect(restoreBackup(services, 'latest')).rejects.toThrow('No space');
    expect(state.loaded).toEqual([]);
  });
});
