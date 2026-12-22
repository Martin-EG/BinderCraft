import type { PocketGridGeometry, SizeMm } from '../types/geometry';

export const getFaceSize = ({
  aperture,
  columns,
  margin,
  pitch,
  rows,
}: PocketGridGeometry): SizeMm => ({
  width: margin.left + (columns - 1) * pitch.x + aperture.width + margin.right,
  height: margin.top + (rows - 1) * pitch.y + aperture.height + margin.bottom,
});
