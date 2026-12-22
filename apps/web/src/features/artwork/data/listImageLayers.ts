import type { DesignLayer, EditedLayer } from '../types/layer';

type ImageLayer<Layer> = Extract<Layer, { readonly kind: 'image' }>;

const isImageLayer = <Layer extends DesignLayer | EditedLayer>(
  layer: Layer,
): layer is ImageLayer<Layer> => layer.kind === 'image';

export const listImageLayers = <Layer extends DesignLayer | EditedLayer>(
  layers: readonly Layer[],
): ImageLayer<Layer>[] => layers.filter(isImageLayer);
