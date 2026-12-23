import { Button, Icon } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { getLayerName } from '../data/getLayerName';
import type { EditedLayer, LayerState } from '../types/layer';
import { LayerBadge } from './LayerBadge';
import { LayerButton, LayerName, LayerRow } from './LayerItem.styles';

interface LayerItemProps {
  readonly isSelected: boolean;
  readonly layer: EditedLayer;
  readonly onChange: (changes: Partial<LayerState>) => void;
  readonly onSelect: () => void;
}

export const LayerItem = ({ isSelected, layer, onChange, onSelect }: LayerItemProps) => {
  const messages = useMessages();
  const { isLocked, isVisible } = layer;
  const name = getLayerName(messages, layer);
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
        <LayerBadge layer={layer} />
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
