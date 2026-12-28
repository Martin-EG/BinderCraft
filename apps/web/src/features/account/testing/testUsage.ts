import type { AccountUsage } from '../types/account';

export const testUsage: AccountUsage = {
  binders: { limit: 50, used: 3 },
  cards: { limit: 5000, used: 1200 },
  storageBytes: { limit: 250_000_000, used: 34_200_000 },
};
