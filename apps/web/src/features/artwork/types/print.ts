import type { ArtworkFraming, CropPlan } from '@bindercraft/geometry';
import type { GapMode } from '@bindercraft/print';

export type PrintScope = 'design' | 'page';

export interface OpenedSource {
  readonly release: () => void;
  readonly source: ImageBitmap | HTMLCanvasElement;
}

export interface PrintDesign {
  readonly framing: ArtworkFraming;
  readonly gapMode: GapMode;
  readonly openSource: () => Promise<OpenedSource>;
  readonly plan: CropPlan;
  readonly size: { readonly height: number; readonly width: number };
}
