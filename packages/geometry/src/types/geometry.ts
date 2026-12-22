export interface SizeMm {
  readonly width: number;
  readonly height: number;
}

export interface RectMm extends SizeMm {
  readonly x: number;
  readonly y: number;
}

export interface RelativeRect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface PocketPosition {
  readonly row: number;
  readonly column: number;
}

export interface PocketPitchMm {
  readonly x: number;
  readonly y: number;
}

export interface PageMarginMm {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

export interface PocketGridGeometry {
  readonly columns: number;
  readonly rows: number;
  readonly aperture: SizeMm;
  readonly pitch: PocketPitchMm;
  readonly margin: PageMarginMm;
}
