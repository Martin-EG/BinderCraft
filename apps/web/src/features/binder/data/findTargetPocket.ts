import type { PocketAddress } from '@bindercraft/domain';
import { isSameAddress } from '@bindercraft/domain';

interface PocketState {
  readonly address: PocketAddress;
  readonly hasArtwork: boolean;
  readonly hasCard: boolean;
}

// Art is covered only when its pocket is chosen, never when the next one is searched.
export const findTargetPocket = (
  pockets: readonly PocketState[],
  chosen: PocketAddress | null,
): PocketAddress | null => {
  const start = chosen
    ? pockets.findIndex(({ address }) => isSameAddress(address, chosen))
    : -1;
  const chosenPocket = pockets[start];
  if (chosenPocket && !chosenPocket.hasCard) return chosenPocket.address;

  const nextPockets = [...pockets.slice(start + 1), ...pockets.slice(0, start + 1)];
  return (
    nextPockets.find(({ hasArtwork, hasCard }) => !hasArtwork && !hasCard)?.address ??
    null
  );
};
