import type { SizeMm } from './geometry';

export interface PointMm {
  readonly x: number;
  readonly y: number;
}

export interface SpinePoint {
  readonly x: number;
  readonly z: number;
}

export interface LeafPoint {
  readonly distance: number;
  readonly offset: number;
}

export interface BentPoint extends SpinePoint {
  readonly angle: number;
}

export interface LeafStackPosition {
  readonly closure: number;
  readonly leafCount: number;
  readonly leafIndex: number;
  readonly leafPitch: number;
  readonly progress: number;
}

export interface ProtectorSize extends SizeMm {
  readonly thickness: number;
}

export interface LeafProfile {
  readonly maxBend: number;
  readonly pitch: number;
  readonly protector: ProtectorSize | null;
}

export interface LeafDepths {
  readonly card: number;
  readonly highlight: number;
  readonly page: number;
  readonly protector: number;
  readonly sleeve: number;
}

export interface CoverPose {
  readonly board: BentPoint;
  readonly spine: BentPoint;
}
