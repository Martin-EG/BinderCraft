import type { Archive } from './archive';
import type { Open } from './encryption';
import type { Database, FileStore } from './sources';

export interface RestoreServices {
  readonly archive: Archive;
  readonly database: Database;
  readonly files: FileStore;
  readonly open: Open;
}

export interface RestoreResult {
  readonly commit: string;
  readonly files: number;
  readonly id: string;
}
