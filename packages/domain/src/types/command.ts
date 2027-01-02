import type { BinderLeaf, CoverDesign, PageFace, PocketAddress } from './binder';

export interface PlaceCardCommand {
  readonly type: 'placeCard';
  readonly address: PocketAddress;
  readonly cardId: string;
  readonly placementId: string;
  readonly replace: boolean;
}

export interface PocketMove {
  readonly from: PocketAddress;
  readonly to: PocketAddress;
}

export interface MovePlacementCommand extends PocketMove {
  readonly type: 'movePlacement';
  readonly swap: boolean;
}

export interface MovePlacementsCommand {
  readonly type: 'movePlacements';
  readonly moves: readonly PocketMove[];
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

export interface ReplaceFaceCommand {
  readonly type: 'replaceFace';
  readonly faceId: string;
  readonly face: PageFace;
}

export interface SetCoverCommand {
  readonly type: 'setCover';
  readonly cover: CoverDesign;
}

export type BinderCommand =
  | PlaceCardCommand
  | MovePlacementCommand
  | MovePlacementsCommand
  | RemovePlacementCommand
  | AddLeafCommand
  | MoveLeafCommand
  | RemoveLeafCommand
  | ReplaceFaceCommand
  | SetCoverCommand;
