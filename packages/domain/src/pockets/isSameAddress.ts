import type { PocketAddress } from '../types/binder';

export const isSameAddress = (first: PocketAddress, second: PocketAddress): boolean =>
  first.faceId === second.faceId &&
  first.position.row === second.position.row &&
  first.position.column === second.position.column;
