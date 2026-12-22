import type { CropPlan } from '@bindercraft/geometry';

import type { SnapLines } from '../types/guides';

const toLines = (start: number, length: number): number[] => [
  start + length / 2,
  start,
  start + length,
];

export const getSnapLines = ({ masterMm, windows }: CropPlan): SnapLines => ({
  x: [
    ...toLines(0, masterMm.width),
    ...windows.flatMap(({ originMm, trim }) => toLines(originMm.x, trim.width)),
  ],
  y: [
    ...toLines(0, masterMm.height),
    ...windows.flatMap(({ originMm, trim }) => toLines(originMm.y, trim.height)),
  ],
});
