export interface Archive {
  readonly list: (prefix: string) => Promise<readonly string[]>;
  readonly read: (key: string) => Promise<Uint8Array>;
  readonly remove: (key: string) => Promise<void>;
  readonly write: (key: string, bytes: Uint8Array) => Promise<void>;
}

export interface S3Settings {
  readonly accessKeyId: string;
  readonly bucket: string;
  readonly endpoint: string;
  readonly region: string;
  readonly secretAccessKey: string;
}

export interface Snapshot {
  readonly date: Date;
  readonly id: string;
  readonly isComplete: boolean;
  readonly keys: readonly string[];
}

export interface PruneResult {
  readonly files: number;
  readonly snapshots: number;
}
