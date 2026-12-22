import type { PocketPitchMm, PocketPosition, SizeMm } from './geometry';

export interface PixelRect {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export interface CropPlanInput {
  readonly region: readonly PocketPosition[];
  readonly reserved: readonly PocketPosition[];
  readonly trim: SizeMm;
  readonly pitch: PocketPitchMm;
  readonly ppi: number;
}

export interface CropWindow {
  readonly position: PocketPosition;
  readonly originMm: { readonly x: number; readonly y: number };
  readonly pixels: PixelRect;
  readonly trim: SizeMm;
}

export interface CropPlan {
  readonly masterMm: SizeMm;
  readonly masterPixels: { readonly width: number; readonly height: number };
  readonly windows: readonly CropWindow[];
}
