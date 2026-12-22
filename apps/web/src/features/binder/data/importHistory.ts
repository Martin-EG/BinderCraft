import { z } from 'zod';

const STORAGE_KEY = 'bindercraft:imports';
const historySchema = z.record(z.string(), z.string());

export type ImportHistory = Readonly<Record<string, string>>;

export const readImportHistory = (storage: Storage): ImportHistory => {
  try {
    return historySchema.parse(JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}'));
  } catch {
    return {};
  }
};

export const recordImport = (storage: Storage, localId: string, cloudId: string): void =>
  storage.setItem(
    STORAGE_KEY,
    JSON.stringify({ ...readImportHistory(storage), [localId]: cloudId }),
  );
