import { Decrypter, Encrypter } from 'age-encryption';
import { createHash } from 'node:crypto';

import type { Open, Seal } from './types/encryption';

// Sealing needs only the public key, so the daily job cannot read old backups.
export const createSeal = (recipient: string): Seal => {
  const encrypter = new Encrypter();
  encrypter.addRecipient(recipient);
  return (bytes) => encrypter.encrypt(bytes);
};

export const toKeyId = (recipient: string): string =>
  createHash('sha256').update(recipient).digest('hex').slice(0, 16);

export const createOpen = (identity: string): Open => {
  const decrypter = new Decrypter();
  decrypter.addIdentity(identity);
  return (bytes) => decrypter.decrypt(bytes);
};

export const readIdentity = (keyFile: string): string => {
  const identity = keyFile
    .split('\n')
    .map((line) => line.trim())
    .find((line) => line.startsWith('AGE-SECRET-KEY-'));
  if (!identity) throw new Error('The key file has no age secret key');
  return identity;
};
