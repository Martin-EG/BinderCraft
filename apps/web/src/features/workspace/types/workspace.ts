import type { Binder, BinderCommand, PageFace, PocketAddress } from '@bindercraft/domain';
import type { PocketPosition } from '@bindercraft/geometry';
import type { History } from '@bindercraft/shared/history';

export type BinderView = 'flat' | 'spatial';

export type SpreadSide = 'left' | 'right';

export interface PagePosition {
  readonly side: SpreadSide;
  readonly spreadIndex: number;
}

export interface VisiblePage {
  readonly face: PageFace | null;
  readonly leafIndex: number;
}

export interface BinderPage extends VisiblePage {
  readonly face: PageFace;
}

export interface GroupSource {
  readonly kind: 'group';
  readonly faceId: string;
  readonly positions: readonly PocketPosition[];
}

export type PlacementSource =
  | GroupSource
  | { readonly kind: 'card'; readonly cardId: string }
  | { readonly kind: 'pocket'; readonly address: PocketAddress };

interface CardConflict {
  readonly kind: 'replace' | 'swap';
  readonly incomingCardId: string;
  readonly currentCardId: string;
  readonly command: BinderCommand;
}

interface GroupConflict {
  readonly kind: 'group';
  readonly displacedCount: number;
  readonly movedCount: number;
  readonly command: BinderCommand;
}

export type PlacementConflict = CardConflict | GroupConflict;

export type PocketActivation =
  | { readonly type: 'target' }
  | { readonly type: 'clear' }
  | { readonly type: 'select'; readonly source: PlacementSource }
  | { readonly type: 'execute'; readonly command: BinderCommand }
  | { readonly type: 'conflict'; readonly conflict: PlacementConflict };

export type SaveStatus = 'saved' | 'saving' | 'error' | 'conflict';

export type BinderHistory = History<Binder>;

export interface WorkspaceSession {
  readonly history: BinderHistory;
  readonly revision: number;
  readonly savedBinder: Binder;
  readonly failedBinder: Binder | null;
  readonly unconfirmed: readonly Binder[];
}

export interface PickerOptions {
  readonly isReplacing?: boolean;
}

export interface OpenOptions {
  readonly isReadOnly?: boolean;
}

export interface WorkspaceState {
  readonly session: WorkspaceSession | null;
  readonly saveStatus: SaveStatus;
  readonly selection: PlacementSource | null;
  readonly conflict: PlacementConflict | null;
  readonly spreadIndex: number;
  readonly side: SpreadSide;
  readonly view: BinderView;
  readonly hasViewFailed: boolean;
  readonly isPickerOpen: boolean;
  readonly pickerAddress: PocketAddress | null;
  readonly isReplacing: boolean;
  readonly isReadOnly: boolean;
  readonly open: (binder: Binder, options?: OpenOptions) => void;
  readonly close: () => void;
  readonly execute: (command: BinderCommand) => void;
  readonly undo: () => void;
  readonly redo: () => void;
  readonly select: (source: PlacementSource | null) => void;
  readonly activatePocket: (address: PocketAddress) => void;
  readonly confirmConflict: () => void;
  readonly cancelConflict: () => void;
  readonly goToSpread: (index: number) => void;
  readonly goToPage: (index: number) => void;
  readonly setView: (view: BinderView, hasFailed?: boolean) => void;
  readonly openPicker: (address: PocketAddress | null, options?: PickerOptions) => void;
  readonly closePicker: () => void;
}
