import type { StoredFile } from './manifest';

export interface Database {
  readonly countUsers: () => Promise<number>;
  readonly dump: () => Promise<Uint8Array>;
  readonly listFiles: () => Promise<readonly StoredFile[]>;
  readonly listMigrations: () => Promise<readonly string[]>;
  readonly load: (dump: Uint8Array) => Promise<void>;
}

export interface FileStore {
  readonly download: (file: StoredFile) => Promise<Uint8Array>;
  readonly upload: (file: StoredFile, bytes: Uint8Array) => Promise<void>;
}
