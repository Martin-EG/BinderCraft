import type { DesignLayout, SavedDesign } from '../types/design';
import type { EditedLayer } from '../types/layer';

const serializeLayout = ({ gapMode, region }: DesignLayout): string =>
  JSON.stringify([
    gapMode,
    region.map(({ column, row }) => `${row}-${column}`).toSorted(),
  ]);

const isSameValue = (first: unknown, second: unknown): boolean =>
  first === second ||
  (Array.isArray(first) && JSON.stringify(first) === JSON.stringify(second));

const isSameLayer = (first: EditedLayer, second: EditedLayer | undefined): boolean => {
  if (first === second) return true;
  const values = new Map<string, unknown>(Object.entries(second ?? {}));
  const entries = Object.entries(first);
  return (
    entries.length === values.size &&
    entries.every(([key, value]) => isSameValue(value, values.get(key)))
  );
};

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
