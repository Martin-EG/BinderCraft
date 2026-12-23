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

export interface PointerSpot {
  readonly clientX: number;
  readonly clientY: number;
}

export interface ViewStep {
  readonly x: number;
  readonly y: number;
}

export interface SceneControls {
  readonly isZoomed: () => boolean;
  readonly pan: (step: ViewStep) => void;
  readonly pickPage: (clientX: number, clientY: number) => PageHit | null;
  readonly resetView: () => void;
  readonly setDragging: (isEnabled: boolean) => void;
  readonly setRotation: (isEnabled: boolean) => void;
  readonly zoom: (factor: number) => void;
}

export interface LeafFaceSurface {
  readonly faceSize: SizeMm;
  readonly getProgress: () => number;
  readonly side: FaceSide;
}
