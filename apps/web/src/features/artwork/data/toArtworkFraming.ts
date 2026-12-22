import type { ArtworkFraming } from '@bindercraft/geometry';

import type { FramingPercent } from '../types/artwork';

export const toArtworkFraming = ({
  horizontal,
  vertical,
  zoom,
}: FramingPercent): ArtworkFraming => ({
  zoom: zoom / 100,
  focusX: horizontal / 100,
  focusY: vertical / 100,
});
