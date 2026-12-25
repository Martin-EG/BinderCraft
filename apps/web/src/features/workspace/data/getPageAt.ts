import type { Binder } from '@bindercraft/domain';

import type { BinderPage } from '../types/workspace';

export const getPageAt = (
  { leaves }: Pick<Binder, 'leaves'>,
  pageIndex: number,
): BinderPage | null => {
  const leafIndex = Math.floor(pageIndex / 2);
  const leaf = leaves[leafIndex];
  if (!leaf) return null;
  return { face: pageIndex % 2 === 0 ? leaf.front : leaf.back, leafIndex };
};
