const LEAVES_BEFORE = 2;
const LEAVES_AFTER = 1;

export const getVisibleLeaves = (anchor: number, leafCount: number): number[] => {
  const first = Math.max(0, anchor - LEAVES_BEFORE);
  const last = Math.min(leafCount - 1, anchor + LEAVES_AFTER);
  return Array.from(
    { length: Math.max(0, last - first + 1) },
    (_, index) => first + index,
  );
};
