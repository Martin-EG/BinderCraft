import { messages } from '@i18n/messages';

import type { EditedLayer } from '../types/layer';

export const getLayerName = (layer: EditedLayer): string => {
  switch (layer.kind) {
    case 'fill':
      return messages.layers.fillName;
    case 'image':
      return layer.name || messages.layers.imageName;
    case 'text':
      return layer.content.trim().split('\n')[0] || messages.layers.textName;
  }
};
