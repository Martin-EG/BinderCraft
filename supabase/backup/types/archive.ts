export interface Archive {
  readonly list: (prefix: string) => Promise<readonly string[]>;
  readonly read: (key: string) => Promise<Uint8Array>;
  readonly remove: (key: string) => Promise<void>;
  readonly write: (key: string, bytes: Uint8Array) => Promise<void>;
}
