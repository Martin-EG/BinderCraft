import type { SizeMm } from '@bindercraft/geometry';
import { RangeField } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { getPositionRange } from '../data/getPositionRange';
import { MAX_SCALE, MIN_SCALE } from '../data/layerLimits';
import { resizeLayer } from '../data/resizeLayer';
import { useTextFont } from '../hooks/useTextFont';
import type { EditedLayer, LayerSettings } from '../types/layer';

interface LayerFieldsProps {
  readonly artboard: SizeMm;
  readonly layer: EditedLayer;
  readonly onChange: (changes: Partial<LayerSettings>) => void;
}

export const LayerFields = ({ artboard, layer, onChange }: LayerFieldsProps) => {
  const messages = useMessages();

  useTextFont(layer.kind === 'text' ? layer : null);
  const range = getPositionRange(layer, artboard);
  const placementFields = [
    { key: 'scale', max: MAX_SCALE, min: MIN_SCALE, unit: '%' },
    { key: 'x', ...range.x, unit: '%' },
    { key: 'y', ...range.y, unit: '%' },
    { key: 'rotation', max: 180, min: -180, unit: '°' },
  ] as const;
  const fields = [
    ...(layer.kind === 'fill' ? [] : placementFields),
    { key: 'opacity', max: 100, min: 0, unit: '%' },
  ] as const;
  const changeField = (key: keyof LayerSettings, value: number) =>
    onChange(key === 'scale' ? resizeLayer(layer, artboard, value) : { [key]: value });

  return fields.map(({ key, ...field }) => (
    <RangeField
      {...field}
      disabled={layer.isLocked}
      key={key}
      label={messages.layers[key]}
      onChange={(value) => changeField(key, value)}
      value={Math.round(layer[key])}
    />
  ));
};
