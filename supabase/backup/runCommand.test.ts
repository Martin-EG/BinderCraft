import { describe, expect, it, vi } from 'vitest';

import { runCommand } from './runCommand';
import { createFakeSources, reverse, testFile } from './testing/createFakeSources';
import { createMemoryArchive } from './testing/createMemoryArchive';
import type { Services } from './types/services';

const setUp = () => {
  const { archive } = createMemoryArchive();
  const source = createFakeSources([testFile('one')]);
  const target = createFakeSources();
  const services: Services = {
    archive: () => archive,
    backup: () => ({
      ...source,
      archive,
      commit: 'abc',
      keyId: 'k1',
      now: () => new Date('2027-01-01T00:00:00Z'),
      seal: reverse,
    }),
    restore: async () => ({ ...target, archive, open: reverse }),
  };
  const log = vi.fn<(message: string) => void>();
  const run = (...args: string[]) => runCommand(args, services, log);
  return { log, run };
};

describe('runCommand', () => {
  it('creates, prunes and restores, and reports counts and time', async () => {
    const { log, run } = setUp();

    await run('create');
    await run('prune');
    await run('restore', 'latest');

    expect(log.mock.calls.map(([message]) => message)).toEqual([
      'Backup 2027-01-01T00-00-00Z: 1 files, 1 new. Took 0 s.',
      'Removed 0 old backups and 0 files.',
      'Restored 2027-01-01T00-00-00Z (commit abc): 1 files. Took 0 s.',
    ]);
  });

  it.each([[[]], [['restore']], [['delete']]])(
    'explains the usage of %j',
    async (args) => {
      await expect(setUp().run(...args)).rejects.toThrow('Use one of');
    },
  );
});
