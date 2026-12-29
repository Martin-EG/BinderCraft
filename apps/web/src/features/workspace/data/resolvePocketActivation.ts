import type { Binder, CreateId, PocketAddress } from '@bindercraft/domain';
import { getPlacement, isSameAddress } from '@bindercraft/domain';

import type { PlacementSource, PocketActivation } from '../types/workspace';
import { resolveGroupActivation } from './resolveGroupActivation';

export const resolvePocketActivation = (
  binder: Binder,
  source: PlacementSource | null,
  address: PocketAddress,
  createId: CreateId,
): PocketActivation => {
  const target = getPlacement(binder, address);

  if (!source) {
    return target
      ? { type: 'select', source: { kind: 'pocket', address } }
      : { type: 'target' };
  }

  if (source.kind === 'group') return resolveGroupActivation(binder, source, address);

  if (source.kind === 'card') {
    const command = {
      type: 'placeCard',
      address,
      cardId: source.cardId,
      placementId: createId(),
      replace: target !== null,
    } as const;
    if (!target) return { type: 'execute', command };
    return {
      type: 'conflict',
      conflict: {
        kind: 'replace',
        incomingCardId: source.cardId,
        currentCardId: target.cardId,
        command,
      },
    };
  }

  const moving = getPlacement(binder, source.address);
  if (!moving || isSameAddress(source.address, address)) return { type: 'clear' };

  const command = {
    type: 'movePlacement',
    from: source.address,
    to: address,
    swap: target !== null,
  } as const;
  if (!target) return { type: 'execute', command };
  return {
    type: 'conflict',
    conflict: {
      kind: 'swap',
      incomingCardId: moving.cardId,
      currentCardId: target.cardId,
      command,
    },
  };
};
