import type { RectMm, RelativeRect, SizeMm } from '../types/geometry';

export const toRelativeRect = (rect: RectMm, container: SizeMm): RelativeRect => ({
  left: rect.x / container.width,
  top: rect.y / container.height,
  width: rect.width / container.width,
  height: rect.height / container.height,
});
