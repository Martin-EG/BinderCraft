import type { PocketGridGeometry, PointMm } from '@bindercraft/geometry';
import { getFaceSize } from '@bindercraft/geometry';

interface PointerPosition {
  readonly clientX: number;
  readonly clientY: number;
}

export const toPointerPoint = (
  { clientX, clientY }: PointerPosition,
  area: Element,
  geometry: PocketGridGeometry,
): PointMm & { readonly mmPerPixel: number } => {
  const { left, top, width } = area.getBoundingClientRect();
  const mmPerPixel = getFaceSize(geometry).width / width;
  return {
    mmPerPixel,
    x: (clientX - left) * mmPerPixel,
    y: (clientY - top) * mmPerPixel,
  };
};
