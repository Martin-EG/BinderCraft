import type { LimitCode } from '../types/limit';

const limitCodes: Readonly<Record<string, LimitCode>> = {
  PT413: 'items',
  PT429: 'requests',
  storage_full: 'storage',
};

export const getLimitCode = (error: unknown): LimitCode | null => {
  if (typeof error !== 'object' || error === null) return null;
  if ('code' in error && String(error.code) in limitCodes) {
    return limitCodes[String(error.code)] ?? null;
  }
  // Storage refuses a copy only through its access rule and gives no other reason.
  const isRefusedFile =
    'message' in error &&
    'name' in error &&
    error.name === 'StorageApiError' &&
    String(error.message).includes('row-level security');
  return isRefusedFile ? 'storage' : null;
};
