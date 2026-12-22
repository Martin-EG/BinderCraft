import { Button, Icon } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import type { EditedLayer, LayerState } from '../types/layer';
import { LayerButton, LayerName, LayerRow, LayerThumbnail } from './LayerItem.styles';

interface LayerItemProps {
  readonly isSelected: boolean;
  readonly layer: EditedLayer;
  readonly onChange: (changes: Partial<LayerState>) => void;
  readonly onSelect: () => void;
}

export const LayerItem = ({ isSelected, layer, onChange, onSelect }: LayerItemProps) => {
  const { image, isLocked, isVisible } = layer;
  const name = messages.layers.name(layer.name);
  const visibilityAction = isVisible ? messages.layers.hide : messages.layers.show;
  const lockAction = isLocked ? messages.layers.unlock : messages.layers.lock;

  return (
    <LayerRow>
      <LayerButton
        aria-pressed={isSelected}
        onClick={onSelect}
        title={name}
        type="button"
      >
        <LayerThumbnail $isVisible={isVisible} alt="" src={image.url} />
        <LayerName>{name}</LayerName>
      </LayerButton>
      <Button
        aria-label={`${visibilityAction} ${name}`}
        onClick={() => onChange({ isVisible: !isVisible })}
        size="compact"
        title={visibilityAction}
        variant="quiet"
      >
        <Icon name={isVisible ? 'eye' : 'eyeOff'} />
      </Button>
      <Button
        aria-label={`${lockAction} ${name}`}
        onClick={() => onChange({ isLocked: !isLocked })}
        size="compact"
        title={lockAction}
        variant="quiet"
      >
        <Icon name={isLocked ? 'lock' : 'unlock'} />
      </Button>
    </LayerRow>
  );
};
