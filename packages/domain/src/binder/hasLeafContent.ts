import type { BinderLeaf } from '../types/binder';

export const hasLeafContent = ({ back, front }: BinderLeaf): boolean =>
  front.placements.length > 0 || back.placements.length > 0;
