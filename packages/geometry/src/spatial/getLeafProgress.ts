export const getLeafProgress = (spreadPosition: number, leafIndex: number): number =>
  Math.max(0, Math.min(1, spreadPosition - leafIndex));
