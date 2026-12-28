import type { PocketPosition } from '@bindercraft/geometry';

// A layer without a list shows in every pocket of its artwork.
export interface PocketMask {
  readonly pockets: readonly PocketPosition[] | null;
}

export type MaskShape =
  'circle' | 'diamond' | 'heart' | 'hexagon' | 'none' | 'rounded' | 'square' | 'star';

export interface MaskSettings {
  readonly mask: MaskShape;
  readonly maskX: number;
  readonly maskY: number;
  readonly maskZoom: number;
}
