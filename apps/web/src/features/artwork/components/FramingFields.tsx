import { RangeField } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import type { FramingPercent } from '../types/artwork';

interface FramingFieldsProps {
  readonly disabled: boolean;
  readonly framing: FramingPercent;
  readonly onChange: (framing: FramingPercent) => void;
}

const framingFields = [
  { key: 'zoom', label: messages.artwork.zoom, min: 100, max: 400 },
  { key: 'horizontal', label: messages.artwork.horizontal, min: 0, max: 100 },
  { key: 'vertical', label: messages.artwork.vertical, min: 0, max: 100 },
] as const;

export const FramingFields = ({ disabled, framing, onChange }: FramingFieldsProps) =>
  framingFields.map(({ key, ...field }) => (
    <RangeField
      {...field}
      disabled={disabled}
      key={key}
      onChange={(value) => onChange({ ...framing, [key]: value })}
      unit="%"
      value={framing[key]}
    />
  ));
