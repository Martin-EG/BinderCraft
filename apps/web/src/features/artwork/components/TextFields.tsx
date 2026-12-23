import { SelectField, TextAreaField } from '@bindercraft/shared/ui';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import { MAX_TEXT_LENGTH } from '../data/layerLimits';
import { textFonts } from '../data/textFonts';
import type { LayerChanges, TextLayer } from '../types/layer';

interface TextFieldsProps {
  readonly layer: TextLayer;
  readonly onChange: (changes: LayerChanges) => void;
}

const getFontOptions = (messages: Messages) =>
  textFonts.map((value) => ({
    value,
    label: messages.layers.fonts[value],
  }));
const getWeightOptions = (messages: Messages) =>
  (['regular', 'bold'] as const).map((value) => ({
    value,
    label: messages.layers.weights[value],
  }));
const getAlignOptions = (messages: Messages) =>
  (['left', 'center', 'right'] as const).map((value) => ({
    value,
    label: messages.layers.alignments[value],
  }));

export const TextFields = ({ layer, onChange }: TextFieldsProps) => {
  const messages = useMessages();
  const { align, content, font, isBold, isLocked } = layer;

  return (
    <>
      <TextAreaField
        disabled={isLocked}
        label={messages.layers.content}
        maxLength={MAX_TEXT_LENGTH}
        onChange={(event) => onChange({ content: event.target.value })}
        value={content}
      />
      <SelectField
        disabled={isLocked}
        label={messages.layers.font}
        onChange={(value) => onChange({ font: value })}
        options={getFontOptions(messages)}
        value={font}
      />
      <SelectField
        disabled={isLocked}
        label={messages.layers.weight}
        onChange={(value) => onChange({ isBold: value === 'bold' })}
        options={getWeightOptions(messages)}
        value={isBold ? 'bold' : 'regular'}
      />
      <SelectField
        disabled={isLocked}
        label={messages.layers.align}
        onChange={(value) => onChange({ align: value })}
        options={getAlignOptions(messages)}
        value={align}
      />
    </>
  );
};
