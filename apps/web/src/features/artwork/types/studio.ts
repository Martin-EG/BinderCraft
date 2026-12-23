import type { PocketPosition } from '@bindercraft/geometry';
import type { GapMode } from '@bindercraft/print';

import type { DesignLayout } from './design';
import type { LayerAction, LayerStack } from './layer';

export interface StudioState extends DesignLayout, LayerStack {}

export type StudioEdit =
  | LayerAction
  | { readonly type: 'gapMode'; readonly gapMode: GapMode }
  | { readonly type: 'region'; readonly region: readonly PocketPosition[] }
  | { readonly type: 'togglePocket'; readonly position: PocketPosition };

export type StudioAction =
  | {
      readonly type: 'edit';
      readonly edit: StudioEdit;
      readonly group?: string | undefined;
    }
  | { readonly type: 'redo' }
  | { readonly type: 'undo' };
