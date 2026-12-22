import type { SizeMm } from '@bindercraft/geometry';

const OVERHANG_MM = 6;

export const COVER_THICKNESS_MM = 3;

export const getCoverSize = (faceSize: SizeMm): SizeMm => ({
  width: faceSize.width + OVERHANG_MM,
  height: faceSize.height + OVERHANG_MM * 2,
});
