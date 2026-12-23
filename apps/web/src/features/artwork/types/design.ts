import type { PocketPosition } from '@bindercraft/geometry';
import type { GapMode } from '@bindercraft/print';
import type { FramingPercent } from '@features/images/types/image';

import type { DesignLayer, EditedLayer } from './layer';

export interface DesignLayout {
  readonly gapMode: GapMode;
  readonly region: readonly PocketPosition[];
}

export interface FaceDesign extends DesignLayout {
  readonly assetId: string;
  readonly faceId: string;
  readonly framing: FramingPercent;
  readonly height: number;
  readonly id: string;
  readonly layers: readonly DesignLayer[] | null;
  readonly revision: number;
  readonly width: number;
}

export interface DesignFiles {
  readonly design: FaceDesign;
  readonly layers: readonly DesignLayer[];
  readonly originals: Readonly<Record<string, File>>;
}

export interface SavedDesign {
  readonly design: FaceDesign;
  readonly layers: readonly EditedLayer[];
}

export interface FaceArtwork {
  readonly design: FaceDesign;
  readonly previewUrl: string;
}

export interface DesignRepository {
  readonly list: (binderId: string) => Promise<FaceDesign[]>;
  readonly remove: (designId: string) => Promise<void>;
  readonly save: (design: FaceDesign) => Promise<FaceDesign>;
}
