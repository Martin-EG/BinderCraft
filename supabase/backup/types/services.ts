import type { Archive } from './archive';
import type { BackupServices } from './backup';
import type { RestoreServices } from './restore';

export interface Services {
  readonly archive: () => Archive;
  readonly backup: () => BackupServices;
  readonly restore: () => Promise<RestoreServices>;
}
