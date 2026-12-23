import type { RectMm, SizeMm } from '../types/geometry';

export const centerRect = ({ height, width }: SizeMm, container: RectMm): RectMm => ({
  height,
  width,
  x: container.x + (container.width - width) / 2,
  y: container.y + (container.height - height) / 2,
});
