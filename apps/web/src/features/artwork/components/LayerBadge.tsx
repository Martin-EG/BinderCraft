import { Icon } from '@bindercraft/shared/ui';

import type { EditedLayer } from '../types/layer';
import { LayerSwatch, LayerThumbnail } from './LayerItem.styles';

interface LayerBadgeProps {
  readonly layer: EditedLayer;
}

export const LayerBadge = ({ layer }: LayerBadgeProps) => {
  switch (layer.kind) {
    case 'fill':
      return <LayerSwatch $color={layer.color} $isVisible={layer.isVisible} />;
    case 'image':
      return <LayerThumbnail $isVisible={layer.isVisible} alt="" src={layer.image.url} />;
    case 'text':
      return (
        <LayerSwatch $isVisible={layer.isVisible}>
          <Icon name="text" />
        </LayerSwatch>
      );
  }
};
