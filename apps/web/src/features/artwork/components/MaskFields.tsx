import type { SizeMm } from '@bindercraft/geometry';
import { RangeField, SelectField } from '@bindercraft/shared/ui';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import { clampPosition } from '../data/clampPosition';
import { getMaskedBounds } from '../data/getMaskedBounds';
import { maskShapes, MAX_MASK_ZOOM, MIN_MASK_ZOOM } from '../data/maskOptions';
import type { EditedImageLayer, LayerChanges } from '../types/layer';
import type { MaskShape } from '../types/mask';

interface MaskFieldsProps {
  readonly artboard: SizeMm;
  readonly layer: EditedImageLayer;
  readonly onChange: (changes: LayerChanges) => void;
}

const MIN_HIDDEN_MM = 0.01;
const getShapeOptions = (messages: Messages) =>
  maskShapes.map((value) => ({
    value,
    label: messages.layers.masks[value],
  }));

export const MaskFields = ({ artboard, layer, onChange }: MaskFieldsProps) => {
  const messages = useMessages();
  const { box, image } = getMaskedBounds(layer.image.source, artboard, layer);
  const fields = [
    { key: 'maskZoom', isFixed: false, max: MAX_MASK_ZOOM, min: MIN_MASK_ZOOM },
    { key: 'maskX', isFixed: image.width - box.width < MIN_HIDDEN_MM, max: 100, min: 0 },
    {
      key: 'maskY',
      isFixed: image.height - box.height < MIN_HIDDEN_MM,
      max: 100,
      min: 0,
    },
  ] as const;
  const changeShape = (mask: MaskShape) =>
    onChange({ mask, ...clampPosition({ ...layer, mask }, artboard, layer) });
  const imageFields =
    layer.mask === 'none'
      ? null
      : fields.map(({ isFixed, key, max, min }) => (
          <RangeField
            disabled={layer.isLocked || isFixed}
            key={key}
            label={messages.layers[key]}
            max={max}
            min={min}
            onChange={(value) => onChange({ [key]: value })}
            unit="%"
            value={layer[key]}
          />
        ));

  return (
    <>
      <SelectField
        disabled={layer.isLocked}
        label={messages.layers.mask}
        onChange={changeShape}
        options={getShapeOptions(messages)}
        value={layer.mask}
      />
      {imageFields}
    </>
  );
};
