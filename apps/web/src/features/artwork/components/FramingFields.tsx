import { RangeField } from '@bindercraft/shared/ui';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import type { FramingPercent } from '../types/artwork';

interface FramingFieldsProps {
  readonly disabled: boolean;
  readonly framing: FramingPercent;
  readonly onChange: (framing: FramingPercent) => void;
}

const getFramingFields = (messages: Messages) =>
  [
    { key: 'zoom', label: messages.artwork.zoom, min: 100, max: 400 },
    { key: 'horizontal', label: messages.artwork.horizontal, min: 0, max: 100 },
    { key: 'vertical', label: messages.artwork.vertical, min: 0, max: 100 },
  ] as const;

export const FramingFields = ({ disabled, framing, onChange }: FramingFieldsProps) => {
  const messages = useMessages();
  return getFramingFields(messages).map(({ key, ...field }) => (
    <RangeField
      {...field}
      disabled={disabled}
      key={key}
      onChange={(value) => onChange({ ...framing, [key]: value })}
      unit="%"
      value={framing[key]}
    />
  ));
};
