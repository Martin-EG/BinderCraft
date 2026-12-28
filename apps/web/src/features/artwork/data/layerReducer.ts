import type { ArtworkImage } from '@features/images/types/image';

import type {
  EditedImageLayer,
  EditedLayer,
  LayerAction,
  LayerStack,
} from '../types/layer';
import { MAX_LAYER_NAME_LENGTH, MAX_LAYERS } from './layerLimits';
import { listImageLayers } from './listImageLayers';
import { NO_MASK } from './maskOptions';

const FIRST_SCALE = 100;
const NEXT_SCALE = 50;

const createImageLayer = (
  id: string,
  image: ArtworkImage,
  scale: number,
): EditedImageLayer => ({
  ...NO_MASK,
  id,
  image,
  isLocked: false,
  isVisible: true,
  kind: 'image',
  name: image.file.name.slice(0, MAX_LAYER_NAME_LENGTH),
  opacity: 100,
  pockets: null,
  rotation: 0,
  scale,
  x: 50,
  y: 50,
});

const insertAbove = (
  layers: readonly EditedLayer[],
  index: number,
  layer: EditedLayer,
): EditedLayer[] => [...layers.slice(0, index + 1), layer, ...layers.slice(index + 1)];

export const layerReducer = (stack: LayerStack, action: LayerAction): LayerStack => {
  const { layers, selectedId } = stack;
  if (action.type === 'select') return { ...stack, selectedId: action.id };
  if (action.type === 'change') {
    const { changes, id } = action;
    return {
      ...stack,
      layers: layers.map((layer) => (layer.id === id ? { ...layer, ...changes } : layer)),
    };
  }
  if (action.type === 'add') {
    if (layers.length >= MAX_LAYERS) return stack;
    const scale = listImageLayers(layers).length === 0 ? FIRST_SCALE : NEXT_SCALE;
    const layer = {
      ...createImageLayer(action.id, action.image, scale),
      ...action.placement,
    };
    return { layers: [...layers, layer], selectedId: layer.id };
  }
  if (action.type === 'insert') {
    if (layers.length >= MAX_LAYERS) return stack;
    const { layer } = action;
    // A color covers the whole area, so it starts behind everything else.
    const inserted = layer.kind === 'fill' ? [layer, ...layers] : [...layers, layer];
    return { layers: inserted, selectedId: layer.id };
  }

  const index = layers.findIndex(({ id }) => id === selectedId);
  const selected = layers[index];
  if (!selected) return stack;
  const others = layers.filter((layer) => layer !== selected);

  switch (action.type) {
    case 'duplicate': {
      if (layers.length >= MAX_LAYERS) return stack;
      const name = action.name.slice(0, MAX_LAYER_NAME_LENGTH);
      const copy = { ...selected, id: action.id, isLocked: false, name };
      return { layers: insertAbove(layers, index, copy), selectedId: copy.id };
    }
    case 'move': {
      const target = index + action.step;
      if (target < 0 || target >= layers.length) return stack;
      return { ...stack, layers: insertAbove(others, target - 1, selected) };
    }
    case 'remove': {
      const next = others[index] ?? others.at(-1);
      return { layers: others, selectedId: next?.id ?? null };
    }
  }
};
