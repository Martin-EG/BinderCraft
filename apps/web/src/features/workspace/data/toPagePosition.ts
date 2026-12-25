import type { PagePosition } from '../types/workspace';

// The front of a leaf is on the right, and its back is on the left of the next spread.
export const toPagePosition = (pageIndex: number): PagePosition => ({
  side: pageIndex % 2 === 0 ? 'right' : 'left',
  spreadIndex: Math.ceil(pageIndex / 2),
});
