import type { Binder } from '@bindercraft/domain';

import type { PagePosition, SpreadSide } from '../types/workspace';

export const clampPosition = (
  { side, spreadIndex: index }: PagePosition,
  { leaves }: Pick<Binder, 'leaves'>,
): PagePosition => {
  const spreadIndex = Math.max(0, Math.min(index, leaves.length));
  const getSide = (): SpreadSide => {
    if (spreadIndex === 0) return 'right';
    return spreadIndex === leaves.length ? 'left' : side;
  };
  return { side: getSide(), spreadIndex };
};
