export interface AccountRepository {
  readonly getEmail: () => Promise<string | null>;
  readonly remove: () => Promise<void>;
}
