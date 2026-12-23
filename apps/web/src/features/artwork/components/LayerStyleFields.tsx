import { ColorField } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import type { EditedLayer, LayerChanges } from '../types/layer';
import { TextFields } from './TextFields';

interface LayerStyleFieldsProps {
  readonly layer: EditedLayer;
  readonly onChange: (changes: LayerChanges) => void;
}

export const LayerStyleFields = ({ layer, onChange }: LayerStyleFieldsProps) => {
  const messages = useMessages();

  if (layer.kind === 'image') return null;
  const textFields =
    layer.kind === 'text' ? <TextFields layer={layer} onChange={onChange} /> : null;

  return (
    <>
      {textFields}
      <ColorField
        disabled={layer.isLocked}
        label={messages.layers.color}
        onChange={(color) => onChange({ color })}
        value={layer.color}
      />
    </>
  );
};
