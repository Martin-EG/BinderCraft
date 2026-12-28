import type { BinderLeaf, CoverDesign, PocketAddress } from './binder';

export interface PlaceCardCommand {
  readonly type: 'placeCard';
  readonly address: PocketAddress;
  readonly cardId: string;
  readonly placementId: string;
  readonly replace: boolean;
}

export interface MovePlacementCommand {
  readonly type: 'movePlacement';
  readonly from: PocketAddress;
  readonly to: PocketAddress;
  readonly swap: boolean;
}

export interface RemovePlacementCommand {
  readonly type: 'removePlacement';
  readonly address: PocketAddress;
}

export interface AddLeafCommand {
  readonly type: 'addLeaf';
  readonly leaf: BinderLeaf;
  readonly toIndex?: number;
}

export interface MoveLeafCommand {
  readonly type: 'moveLeaf';
  readonly leafId: string;
  readonly toIndex: number;
}

export interface RemoveLeafCommand {
  readonly type: 'removeLeaf';
  readonly leafId: string;
  readonly discardContent: boolean;
}

export interface SetCoverCommand {
  readonly type: 'setCover';
  readonly cover: CoverDesign;
}

export type BinderCommand =
  | PlaceCardCommand
  | MovePlacementCommand
  | RemovePlacementCommand
  | AddLeafCommand
  | MoveLeafCommand
  | RemoveLeafCommand
  | SetCoverCommand;
