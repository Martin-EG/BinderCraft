import { readFile } from 'node:fs/promises';

import type { BackupServices } from './createBackup';
import { createDatabase } from './createDatabase';
import { createOpen, createSeal, readIdentity } from './createEncryption';
import { createFileStore } from './createFileStore';
import { createRunner } from './createRunner';
import { createS3Archive } from './createS3Archive';
import type { Environment } from './createSettingsReader';
import { createSettingsReader } from './createSettingsReader';
import type { RestoreServices } from './restoreBackup';
import { toConnectionEnvironment } from './toConnectionEnvironment';
import type { Archive } from './types/archive';

const createArchive = (environment: Environment): Archive => {
  const read = createSettingsReader(environment);
  return createS3Archive({
    accessKeyId: read('BACKUP_S3_KEY_ID'),
    bucket: read('BACKUP_S3_BUCKET'),
    endpoint: read('BACKUP_S3_ENDPOINT'),
    region: read('BACKUP_S3_REGION'),
    secretAccessKey: read('BACKUP_S3_SECRET'),
  });
};

const createProjectDatabase = (environment: Environment, url: string) =>
  createDatabase(createRunner({ ...environment, ...toConnectionEnvironment(url) }));

export const createServices = (environment: Environment) => {
  const read = createSettingsReader(environment);

  return {
    archive: () => createArchive(environment),
    backup: (): BackupServices => ({
      archive: createArchive(environment),
      commit: environment.GITHUB_SHA ?? 'unknown',
      database: createProjectDatabase(environment, read('BACKUP_DATABASE_URL')),
      files: createFileStore(read('BACKUP_SUPABASE_URL'), read('BACKUP_SECRET_KEY')),
      now: () => new Date(),
      seal: createSeal(read('BACKUP_AGE_RECIPIENT')),
    }),
    // The target has its own names, so a restore never reuses the production values.
    restore: async (): Promise<RestoreServices> => ({
      archive: createArchive(environment),
      database: createProjectDatabase(environment, read('RESTORE_DATABASE_URL')),
      files: createFileStore(read('RESTORE_SUPABASE_URL'), read('RESTORE_SECRET_KEY')),
      open: createOpen(
        readIdentity(await readFile(read('RESTORE_AGE_KEY_FILE'), 'utf8')),
      ),
    }),
  };
};

export type Services = ReturnType<typeof createServices>;
