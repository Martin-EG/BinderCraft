import type { Binder } from '@bindercraft/domain';

export const countPlacements = ({ leaves }: Pick<Binder, 'leaves'>): number =>
  leaves.reduce(
    (total, { back, front }) => total + front.placements.length + back.placements.length,
    0,
  );
