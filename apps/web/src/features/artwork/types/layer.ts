import type { ArtworkImage } from './artwork';

export interface LayerSettings {
  readonly opacity: number;
  readonly rotation: number;
  readonly scale: number;
  readonly x: number;
  readonly y: number;
}

export interface LayerState extends LayerSettings {
  readonly id: string;
  readonly isLocked: boolean;
  readonly isVisible: boolean;
  readonly name: string;
}

export interface DesignLayer extends LayerState {
  readonly assetId: string;
  readonly height: number;
  readonly kind: 'image';
  readonly width: number;
}

export interface EditedLayer extends LayerState {
  readonly image: ArtworkImage;
}

export interface RenderedLayer extends LayerSettings {
  readonly image: { readonly source: ImageBitmap | HTMLCanvasElement };
}

export interface MeasuredLayer extends LayerSettings {
  readonly height: number;
  readonly width: number;
}

export type LayerAction =
  | { readonly type: 'add'; readonly image: ArtworkImage; readonly id: string }
  | {
      readonly type: 'change';
      readonly changes: Partial<LayerState>;
      readonly id: string;
    }
  | { readonly type: 'duplicate'; readonly id: string; readonly name: string }
  | { readonly type: 'move'; readonly step: 1 | -1 }
  | { readonly type: 'remove' }
  | { readonly type: 'select'; readonly id: string };

export interface LayerStack {
  readonly layers: readonly EditedLayer[];
  readonly selectedId: string | null;
}
