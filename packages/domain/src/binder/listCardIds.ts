import type { Binder } from '../types/binder';

export const listCardIds = ({ leaves }: Pick<Binder, 'leaves'>): string[] => [
  ...new Set(
    leaves.flatMap(({ back, front }) =>
      [...front.placements, ...back.placements].map(({ cardId }) => cardId),
    ),
  ),
];
