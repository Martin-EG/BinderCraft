import type { Archive } from './archive';
import type { Seal } from './encryption';
import type { Database, FileStore } from './sources';

export interface BackupServices {
  readonly archive: Archive;
  readonly commit: string;
  readonly database: Database;
  readonly files: FileStore;
  readonly keyId: string;
  readonly now: () => Date;
  readonly seal: Seal;
}

export interface BackupResult {
  readonly copied: number;
  readonly files: number;
  readonly id: string;
}
