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
  readonly progress: number;
}

export interface CoverPose {
  readonly board: BentPoint;
  readonly spine: BentPoint;
}
