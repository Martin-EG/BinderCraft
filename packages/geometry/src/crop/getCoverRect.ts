import type { ArtworkFraming } from '../types/framing';
import type { RectMm, SizeMm } from '../types/geometry';

const isFraction = (value: number): boolean => value >= 0 && value <= 1;

export const getCoverRect = (
  source: { readonly width: number; readonly height: number },
  container: SizeMm,
  { focusX, focusY, zoom }: ArtworkFraming,
): RectMm => {
  if (!(source.width > 0 && source.height > 0)) {
    throw new RangeError('Artwork source has no area');
  }
  if (!(zoom >= 1) || !isFraction(focusX) || !isFraction(focusY)) {
    throw new RangeError('Artwork framing would expose an empty area');
  }

  const scale =
    Math.max(container.width / source.width, container.height / source.height) * zoom;
  const width = source.width * scale;
  const height = source.height * scale;

  return {
    x: (container.width - width) * focusX,
    y: (container.height - height) * focusY,
    width,
    height,
  };
};
