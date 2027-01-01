import { generateIdentity, identityToRecipient } from 'age-encryption';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { createServices } from './createServices';

const storage = {
  BACKUP_S3_BUCKET: 'copies',
  BACKUP_S3_ENDPOINT: 'https://s3.example.test',
  BACKUP_S3_KEY_ID: 'id',
  BACKUP_S3_REGION: 'test',
  BACKUP_S3_SECRET: 'secret',
};
const url = 'postgresql://postgres:pw@localhost/postgres';

describe('createServices', () => {
  it('builds the daily services without the secret age key', async () => {
    const recipient = await identityToRecipient(await generateIdentity());
    const services = createServices({
      ...storage,
      BACKUP_AGE_RECIPIENT: recipient,
      BACKUP_DATABASE_URL: url,
      BACKUP_SECRET_KEY: 'key',
      BACKUP_SUPABASE_URL: 'https://project.test',
    });

    expect(services.backup().commit).toBe('unknown');
    expect(services.backup().now()).toBeInstanceOf(Date);
    expect(services.archive()).toHaveProperty('write');
  });

  it('names the variable that is missing', () => {
    expect(() => createServices(storage).backup()).toThrow('BACKUP_DATABASE_URL');
  });

  it('restores only with the names of the target', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'backup-key-'));
    const keyFile = join(folder, 'key.txt');
    await writeFile(keyFile, `${await generateIdentity()}\n`);
    const environment = {
      ...storage,
      RESTORE_AGE_KEY_FILE: keyFile,
      RESTORE_DATABASE_URL: url,
      RESTORE_SECRET_KEY: 'key',
      RESTORE_SUPABASE_URL: 'https://target.test',
    };

    await expect(createServices(environment).restore()).resolves.toHaveProperty('open');
    await expect(createServices(storage).restore()).rejects.toThrow('RESTORE_');
    await rm(folder, { recursive: true });
  });
});
