import type { Binder, PocketAddress } from '@bindercraft/domain';
import {
  getPlacement,
  getTemplate,
  isSameAddress,
  shiftPositions,
} from '@bindercraft/domain';

import type { GroupSource, PocketActivation } from '../types/workspace';

const togglePocket = (
  source: GroupSource,
  { faceId, position }: PocketAddress,
): PocketActivation => {
  const others = source.positions.filter(
    (candidate) => !isSameAddress({ faceId, position: candidate }, { faceId, position }),
  );
  const isAdding = others.length === source.positions.length;
  const positions = isAdding ? [...others, position] : others;
  return positions.length > 0
    ? { type: 'select', source: { ...source, positions } }
    : { type: 'clear' };
};

export const resolveGroupActivation = (
  binder: Binder,
  source: GroupSource,
  address: PocketAddress,
): PocketActivation => {
  const isSamePage = source.faceId === address.faceId;
  if (isSamePage && getPlacement(binder, address)) return togglePocket(source, address);

  const { geometry } = getTemplate(binder.templateKey, binder.templateVersion);
  const moves = shiftPositions(geometry, source.positions, address.position).map(
    ({ from, to }) => ({
      from: { faceId: source.faceId, position: from },
      to: { faceId: address.faceId, position: to },
    }),
  );
  if (moves.every(({ from, to }) => isSameAddress(from, to))) {
    return { type: 'select', source };
  }

  const displacedCount = moves.filter(
    ({ to }) =>
      getPlacement(binder, to) && !moves.some(({ from }) => isSameAddress(from, to)),
  ).length;
  const command = { type: 'movePlacements', moves, swap: displacedCount > 0 } as const;
  if (displacedCount === 0) return { type: 'execute', command };
  return {
    type: 'conflict',
    conflict: { kind: 'group', command, displacedCount, movedCount: moves.length },
  };
};
