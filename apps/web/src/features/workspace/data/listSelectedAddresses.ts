import type { PocketAddress } from '@bindercraft/domain';

import type { PlacementSource } from '../types/workspace';

export const listSelectedAddresses = (
  selection: PlacementSource | null,
): readonly PocketAddress[] => {
  if (selection?.kind === 'pocket') return [selection.address];
  if (selection?.kind !== 'group') return [];
  const { faceId, positions } = selection;
  return positions.map((position) => ({ faceId, position }));
};
