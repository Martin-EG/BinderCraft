import type { ProtectorSize, SizeMm } from '@bindercraft/geometry';

export interface PocketFit {
  readonly aperture: SizeMm;
  readonly protector: ProtectorSize | null;
}
