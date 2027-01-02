import type { PocketPosition, RectMm, SizeMm } from '@bindercraft/geometry';

export type PocketStatus = 'insert' | 'reserved' | 'unused';

export interface MappedPocket {
  readonly areaMm: RectMm;
  readonly fileName: string | null;
  readonly pocket: number;
  readonly position: PocketPosition;
  readonly status: PocketStatus;
}

export interface PageLayout {
  readonly pockets: readonly MappedPocket[];
  readonly sizeMm: SizeMm;
}

export interface ReferenceSheet {
  readonly canvas: HTMLCanvasElement;
  readonly context: CanvasRenderingContext2D;
  readonly toPixelRect: (area: RectMm) => RectMm;
}
