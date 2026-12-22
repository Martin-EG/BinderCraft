import type { PocketPosition } from '@bindercraft/geometry';
import type { GapMode } from '@bindercraft/print';

import type { FramingPercent } from './artwork';

export interface DesignSettings {
  readonly framing: FramingPercent;
  readonly gapMode: GapMode;
  readonly region: readonly PocketPosition[];
}

export interface FaceDesign extends DesignSettings {
  readonly assetId: string;
  readonly faceId: string;
  readonly height: number;
  readonly id: string;
  readonly revision: number;
  readonly width: number;
}

export interface SavedDesign {
  readonly design: FaceDesign;
  readonly original: File;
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

export interface ArtworkFiles {
  readonly original: Blob;
  readonly preview: Blob;
}

export interface ArtworkStorage {
  readonly copy: (assetId: string, newAssetId: string) => Promise<void>;
  readonly downloadOriginal: (assetId: string) => Promise<File>;
  readonly getPreviewUrls: (
    assetIds: readonly string[],
  ) => Promise<Readonly<Record<string, string>>>;
  readonly remove: (assetIds: readonly string[]) => Promise<void>;
  readonly upload: (assetId: string, files: ArtworkFiles) => Promise<void>;
}
