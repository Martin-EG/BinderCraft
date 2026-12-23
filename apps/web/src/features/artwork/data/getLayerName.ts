import type { Messages } from '@i18n/types/messages';

import type { EditedLayer } from '../types/layer';

export const getLayerName = (messages: Messages, layer: EditedLayer): string => {
  switch (layer.kind) {
    case 'fill':
      return messages.layers.fillName;
    case 'image':
      return layer.name || messages.layers.imageName;
    case 'text':
      return layer.content.trim().split('\n')[0] || messages.layers.textName;
  }
};
