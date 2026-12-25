import type { PagePosition } from '../types/workspace';

export const toPageIndex = ({ side, spreadIndex }: PagePosition): number =>
  spreadIndex * 2 - (side === 'left' ? 1 : 0);
