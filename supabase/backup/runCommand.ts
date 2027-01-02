import { createBackup } from './createBackup';
import { pruneBackups } from './pruneBackups';
import { restoreBackup } from './restoreBackup';
import type { Services } from './types/services';

const USAGE = 'Use one of: create, prune, restore <snapshot id or latest>';

export const runCommand = async (
  [command, snapshot]: readonly string[],
  services: Services,
  log: (message: string) => void,
): Promise<void> => {
  const startedAt = performance.now();
  const seconds = () => Math.round((performance.now() - startedAt) / 1000);

  if (command === 'create') {
    const { copied, files, id } = await createBackup(services.backup());
    log(`Backup ${id}: ${files} files, ${copied} new. Took ${seconds()} s.`);
  } else if (command === 'prune') {
    const { files, snapshots } = await pruneBackups(services.archive(), new Date());
    log(`Removed ${snapshots} old backups and ${files} files.`);
  } else if (command === 'restore' && snapshot) {
    const restore = await services.restore();
    const { commit, files, id } = await restoreBackup(restore, snapshot);
    log(`Restored ${id} (commit ${commit}): ${files} files. Took ${seconds()} s.`);
  } else {
    throw new Error(USAGE);
  }
};
