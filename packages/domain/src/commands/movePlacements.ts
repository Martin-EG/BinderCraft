import { isPositionInGrid } from '@bindercraft/geometry';

import { getPlacement } from '../binder/getPlacement';
import { DomainError } from '../errors/DomainError';
import { isSameAddress } from '../pockets/isSameAddress';
import type { Binder, PocketAddress } from '../types/binder';
import type { MovePlacementsCommand, PocketMove } from '../types/command';
import type { BinderTemplate } from '../types/template';
import { updateFace } from './updateFace';

const includesAddress = (
  addresses: readonly PocketAddress[],
  address: PocketAddress,
): boolean => addresses.some((candidate) => isSameAddress(candidate, address));

const hasRepeats = (addresses: readonly PocketAddress[]): boolean =>
  addresses.some((address, index) =>
    includesAddress(addresses.slice(index + 1), address),
  );

export const movePlacements = (
  binder: Binder,
  template: BinderTemplate,
  { moves, swap }: Omit<MovePlacementsCommand, 'type'>,
): Binder => {
  const sources = moves.map(({ from }) => from);
  const targets = moves.map(({ to }) => to);
  const isOutside = targets.some(
    ({ position }) => !isPositionInGrid(template.geometry, position),
  );
  if (isOutside || hasRepeats(sources) || hasRepeats(targets)) {
    throw new DomainError('INVALID_POCKET');
  }
  if (sources.some((source) => !getPlacement(binder, source))) {
    throw new DomainError('POCKET_EMPTY');
  }
  if (moves.every(({ from, to }) => isSameAddress(from, to))) return binder;

  const freed = sources.filter((source) => !includesAddress(targets, source));
  const entered = targets.filter((target) => !includesAddress(sources, target));
  const displaced = entered.flatMap((from, index): PocketMove[] => {
    const to = freed[index];
    return to && getPlacement(binder, from) ? [{ from, to }] : [];
  });
  if (displaced.length > 0 && !swap) throw new DomainError('POCKET_OCCUPIED');

  const allMoves = [...moves, ...displaced];
  const left = allMoves.map(({ from }) => from);
  const faceIds = new Set(allMoves.flatMap(({ from, to }) => [from.faceId, to.faceId]));
  const getArrivals = (faceId: string) =>
    allMoves.flatMap(({ from, to }) => {
      const placement = to.faceId === faceId ? getPlacement(binder, from) : null;
      return placement ? [{ ...placement, position: to.position }] : [];
    });

  return [...faceIds].reduce(
    (updated, faceId) =>
      updateFace(updated, faceId, (placements) => [
        ...placements.filter(
          ({ position }) => !includesAddress(left, { faceId, position }),
        ),
        ...getArrivals(faceId),
      ]),
    binder,
  );
};
