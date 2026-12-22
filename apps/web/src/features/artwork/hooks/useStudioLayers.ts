import type { EditedLayer } from '../types/layer';
import { useLayerImages } from './useLayerImages';
import { useLayers } from './useLayers';

export const useStudioLayers = (initial?: readonly EditedLayer[]) => {
  const stack = useLayers(initial);
  const { error, load } = useLayerImages(stack.layers, stack.add);

  return { addImage: load, imageError: error, stack };
};
