import type { Binder, BinderCommand, PocketAddress } from '@bindercraft/domain';
import type { History } from '@bindercraft/shared/history';

export type PlacementSource =
  | { readonly kind: 'card'; readonly cardId: string }
  | { readonly kind: 'pocket'; readonly address: PocketAddress };

export interface PlacementConflict {
  readonly kind: 'replace' | 'swap';
  readonly incomingCardId: string;
  readonly currentCardId: string;
  readonly command: BinderCommand;
}

export type PocketActivation =
  | { readonly type: 'ignore' }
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
}
