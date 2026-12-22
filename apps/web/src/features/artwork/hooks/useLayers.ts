import { useReducer } from 'react';

import { createId } from '@features/binder/data/createId';
import { messages } from '@i18n/messages';

import { MAX_LAYERS } from '../data/layerLimits';
import { layerReducer } from '../data/layerReducer';
import type { ArtworkImage } from '../types/artwork';
import type { EditedLayer, LayerState } from '../types/layer';

export const useLayers = (initial: readonly EditedLayer[] = []) => {
  const [{ layers, selectedId }, dispatch] = useReducer(layerReducer, {
    layers: initial,
    selectedId: initial.at(-1)?.id ?? null,
  });
  const selectedIndex = layers.findIndex(({ id }) => id === selectedId);
  const selected = layers[selectedIndex] ?? null;

  return {
    add: (image: ArtworkImage) => dispatch({ type: 'add', id: createId(), image }),
    canMoveDown: selectedIndex > 0,
    canMoveUp: selected !== null && selectedIndex < layers.length - 1,
    change: (id: string, changes: Partial<LayerState>) =>
      dispatch({ type: 'change', changes, id }),
    duplicate: () =>
      dispatch({
        type: 'duplicate',
        id: createId(),
        name: messages.layers.copyName(messages.layers.name(selected?.name ?? '')),
      }),
    isFull: layers.length >= MAX_LAYERS,
    layers,
    move: (step: 1 | -1) => dispatch({ type: 'move', step }),
    remove: () => dispatch({ type: 'remove' }),
    select: (id: string) => dispatch({ type: 'select', id }),
    selected,
  };
};
