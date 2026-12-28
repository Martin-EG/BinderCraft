import type { ArtworkImage } from '@features/images/types/image';

import type { MaskSettings, PocketMask } from './mask';

export interface LayerSettings {
  readonly opacity: number;
  readonly rotation: number;
  readonly scale: number;
  readonly x: number;
  readonly y: number;
}

export interface LayerState extends LayerSettings, PocketMask {
  readonly id: string;
  readonly isLocked: boolean;
  readonly isVisible: boolean;
  readonly name: string;
}

export type TextFont =
  | 'bricolage'
  | 'figtree'
  | 'caveat'
  | 'cinzel'
  | 'fredoka'
  | 'orbitron'
  | 'oswald'
  | 'pixelify'
  | 'playfair';
export type TextAlignment = 'center' | 'left' | 'right';

export interface TextSettings {
  readonly align: TextAlignment;
  readonly color: string;
  readonly content: string;
  readonly font: TextFont;
  readonly isBold: boolean;
}

export interface TextLayer extends LayerState, TextSettings {
  readonly kind: 'text';
}

export interface FillLayer extends LayerState {
  readonly color: string;
  readonly kind: 'fill';
}

export interface DesignImageLayer extends LayerState, MaskSettings {
  readonly assetId: string;
  readonly height: number;
  readonly kind: 'image';
  readonly width: number;
}

export interface EditedImageLayer extends LayerState, MaskSettings {
  readonly image: ArtworkImage;
  readonly kind: 'image';
}

export interface RenderedImageLayer extends LayerSettings, MaskSettings, PocketMask {
  readonly image: { readonly source: ImageBitmap | HTMLCanvasElement };
  readonly kind: 'image';
}

export type DesignLayer = DesignImageLayer | FillLayer | TextLayer;
export type EditedLayer = EditedImageLayer | FillLayer | TextLayer;
export type RenderedLayer = FillLayer | RenderedImageLayer | TextLayer;

export type LayerChanges = Partial<LayerState & MaskSettings & TextSettings>;

export interface MeasuredImage extends LayerSettings, MaskSettings {
  readonly height: number;
  readonly width: number;
}

export interface TextLine {
  readonly baseline: number;
  readonly text: string;
}

export interface TextLayout {
  readonly anchor: number;
  readonly height: number;
  readonly lines: readonly TextLine[];
  readonly width: number;
}

export type LayerAction =
  | {
      readonly type: 'add';
      readonly image: ArtworkImage;
      readonly id: string;
      readonly placement?: Partial<LayerSettings> | undefined;
    }
  | { readonly type: 'change'; readonly changes: LayerChanges; readonly id: string }
  | { readonly type: 'duplicate'; readonly id: string; readonly name: string }
  | { readonly type: 'insert'; readonly layer: FillLayer | TextLayer }
  | { readonly type: 'move'; readonly step: 1 | -1 }
  | { readonly type: 'remove' }
  | { readonly type: 'select'; readonly id: string };

export interface LayerStack {
  readonly layers: readonly EditedLayer[];
  readonly selectedId: string | null;
}
