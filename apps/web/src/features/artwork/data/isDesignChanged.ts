import type { DesignLayout, SavedDesign } from '../types/design';
import type { EditedLayer } from '../types/layer';

const serializeLayout = ({ gapMode, region }: DesignLayout): string =>
  JSON.stringify([
    gapMode,
    region.map(({ column, row }) => `${row}-${column}`).toSorted(),
  ]);

const isSameLayer = (first: EditedLayer, second: EditedLayer | undefined): boolean =>
  first === second ||
  (second !== undefined &&
    first.id === second.id &&
    first.image === second.image &&
    first.isLocked === second.isLocked &&
    first.isVisible === second.isVisible &&
    first.name === second.name &&
    first.opacity === second.opacity &&
    first.rotation === second.rotation &&
    first.scale === second.scale &&
    first.x === second.x &&
    first.y === second.y);

export const isDesignChanged = (
  saved: SavedDesign | null,
  layers: readonly EditedLayer[],
  layout: DesignLayout,
): boolean => {
  if (!saved) return layers.length > 0;
  return (
    saved.layers.length !== layers.length ||
    !layers.every((layer, index) => isSameLayer(layer, saved.layers[index])) ||
    serializeLayout(saved.design) !== serializeLayout(layout)
  );
};
