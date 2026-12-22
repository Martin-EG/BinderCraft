import type { FaceSide } from '@bindercraft/domain';
import type { PocketGridGeometry, PocketPosition, SizeMm } from '@bindercraft/geometry';

export type BinderView = 'flat' | 'spatial';

export interface BinderMotion {
  closure: number;
  dragPosition: number | null;
  position: number;
}

export interface MotionTarget {
  readonly isOpen: boolean;
  readonly isReduced: boolean;
  readonly spreadIndex: number;
}

export interface PageTarget {
  readonly faceId: string;
  readonly geometry: PocketGridGeometry;
  readonly side: FaceSide;
}

export interface PageHit {
  readonly faceId: string;
  readonly position: PocketPosition | null;
  readonly side: FaceSide;
}

export interface SceneControls {
  readonly pickPage: (clientX: number, clientY: number) => PageHit | null;
  readonly resetView: () => void;
  readonly setRotation: (isEnabled: boolean) => void;
  readonly zoom: (factor: number) => void;
}

export interface LeafFaceSurface {
  readonly faceSize: SizeMm;
  readonly getProgress: () => number;
  readonly side: FaceSide;
}
