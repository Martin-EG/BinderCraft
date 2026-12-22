import type { CropPlan } from '@bindercraft/geometry';
import type { GapMode } from '@bindercraft/print';

import type { MeasuredImage, RenderedLayer } from './layer';

export type PrintScope = 'design' | 'page';

export interface OpenedLayers {
  readonly layers: readonly RenderedLayer[];
  readonly release: () => void;
}

export interface PrintDesign {
  readonly gapMode: GapMode;
  readonly images: readonly MeasuredImage[];
  readonly openLayers: () => Promise<OpenedLayers>;
  readonly plan: CropPlan;
}
