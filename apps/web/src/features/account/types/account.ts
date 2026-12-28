export interface Usage {
  readonly limit: number;
  readonly used: number;
}

export interface AccountUsage {
  readonly binders: Usage;
  readonly cards: Usage;
  readonly storageBytes: Usage;
}

export interface AccountRepository {
  readonly getEmail: () => Promise<string | null>;
  readonly getUsage: () => Promise<AccountUsage>;
  readonly remove: () => Promise<void>;
}
