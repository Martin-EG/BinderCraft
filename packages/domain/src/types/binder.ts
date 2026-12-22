import type { PocketPosition } from '@bindercraft/geometry';

import type { TemplateKey } from './template';

export type CreateId = () => string;

export type CoverColor = 'cobalt' | 'crimson' | 'forest' | 'graphite' | 'violet';

export type FaceSide = 'front' | 'back';

export interface PocketPlacement {
  readonly id: string;
  readonly type: 'card';
  readonly position: PocketPosition;
  readonly cardId: string;
}

export interface PageFace {
  readonly id: string;
  readonly side: FaceSide;
  readonly placements: readonly PocketPlacement[];
}

export interface BinderLeaf {
  readonly id: string;
  readonly front: PageFace;
  readonly back: PageFace;
}

export interface Binder {
  readonly id: string;
  readonly name: string;
  readonly templateKey: TemplateKey;
  readonly templateVersion: number;
  readonly coverColor: CoverColor;
  readonly revision: number;
  readonly leaves: readonly BinderLeaf[];
}

export interface PocketAddress {
  readonly faceId: string;
  readonly position: PocketPosition;
}

export interface Spread {
  readonly left: PageFace | null;
  readonly right: PageFace | null;
}
