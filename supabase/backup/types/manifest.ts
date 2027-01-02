export interface StoredFile {
  readonly bucket: string;
  readonly name: string;
  readonly type: string;
  readonly version: string;
}

export interface Manifest {
  readonly commit: string;
  readonly createdAt: string;
  readonly files: readonly StoredFile[];
  readonly keyId: string;
  readonly migrations: readonly string[];
}
