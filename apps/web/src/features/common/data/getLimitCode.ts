import type { LimitCode } from '../types/limit';

const databaseCodes: Readonly<Record<string, LimitCode>> = {
  PT413: 'items',
  PT429: 'requests',
};

export const getLimitCode = (error: unknown): LimitCode | null => {
  if (typeof error !== 'object' || error === null) return null;
  if ('code' in error && String(error.code) in databaseCodes) {
    return databaseCodes[String(error.code)] ?? null;
  }
  // Storage refuses a file only through its access rule and gives no other reason.
  const isRefusedFile =
    'message' in error &&
    'name' in error &&
    error.name === 'StorageApiError' &&
    String(error.message).includes('row-level security');
  return isRefusedFile ? 'storage' : null;
};
