import { createId } from '@bindercraft/shared/identity';
import type { ArtworkImage } from '@features/images/types/image';
import { useMessages } from '@i18n/useMessages';

import { createFillLayer, createTextLayer } from '../data/createLayer';
import { getLayerName } from '../data/getLayerName';
import { MAX_LAYERS } from '../data/layerLimits';
import type {
  LayerAction,
  LayerChanges,
  LayerSettings,
  LayerStack,
} from '../types/layer';
import { useEditGroup } from './useEditGroup';

export const useLayers = (
  { layers, selectedId }: LayerStack,
  dispatch: (action: LayerAction, group?: string) => void,
) => {
  const messages = useMessages();
  const getGroup = useEditGroup();
  const selectedIndex = layers.findIndex(({ id }) => id === selectedId);
  const selected = layers[selectedIndex] ?? null;

  return {
    add: (image: ArtworkImage, placement?: Partial<LayerSettings>) =>
      dispatch({ type: 'add', id: createId(), image, placement }),
    addFill: () => dispatch({ type: 'insert', layer: createFillLayer(createId()) }),
    addText: () =>
      dispatch({
        type: 'insert',
        layer: createTextLayer(createId(), messages.layers.defaultText),
      }),
    canMoveDown: selectedIndex > 0,
    canMoveUp: selected !== null && selectedIndex < layers.length - 1,
    change: (id: string, changes: LayerChanges, group = getGroup(id, changes)) =>
      dispatch({ type: 'change', changes, id }, group),
    duplicate: () =>
      dispatch({
        type: 'duplicate',
        id: createId(),
        name:
          selected?.kind === 'image'
            ? messages.layers.copyName(getLayerName(messages, selected))
            : '',
      }),
    isFull: layers.length >= MAX_LAYERS,
    layers,
    move: (step: 1 | -1) => dispatch({ type: 'move', step }),
    remove: () => dispatch({ type: 'remove' }),
    select: (id: string) => dispatch({ type: 'select', id }),
    selected,
  };
};
