import type { ArtworkImage } from '../types/artwork';
import type { DesignSettings, SavedDesign } from '../types/design';

const serialize = ({ framing, gapMode, region }: DesignSettings): string =>
  JSON.stringify([
    framing.zoom,
    framing.horizontal,
    framing.vertical,
    gapMode,
    region.map(({ column, row }) => `${row}-${column}`).toSorted(),
  ]);

export const isDesignChanged = (
  saved: SavedDesign | null,
  image: ArtworkImage | null,
  settings: DesignSettings,
): boolean => {
  if (!image) return false;
  if (!saved || saved.original !== image.file) return true;
  return serialize(saved.design) !== serialize(settings);
};
