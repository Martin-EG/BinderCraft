import { readFile } from 'node:fs/promises';

import { createDatabase } from './createDatabase';
import { createOpen, createSeal, readIdentity, toKeyId } from './createEncryption';
import { createFileStore } from './createFileStore';
import { createRunner } from './createRunner';
import { createS3Archive } from './createS3Archive';
import { createSettingsReader } from './createSettingsReader';
import { toConnectionEnvironment } from './toConnectionEnvironment';
import type { Archive } from './types/archive';
import type { BackupServices } from './types/backup';
import type { Environment } from './types/environment';
import type { RestoreServices } from './types/restore';
import type { Services } from './types/services';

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

export const createServices = (environment: Environment): Services => {
  const read = createSettingsReader(environment);

  return {
    archive: () => createArchive(environment),
    backup: (): BackupServices => ({
      archive: createArchive(environment),
      commit: environment.GITHUB_SHA ?? 'unknown',
      database: createProjectDatabase(environment, read('BACKUP_DATABASE_URL')),
      files: createFileStore(read('BACKUP_SUPABASE_URL'), read('BACKUP_SECRET_KEY')),
      keyId: toKeyId(read('BACKUP_AGE_RECIPIENT')),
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
