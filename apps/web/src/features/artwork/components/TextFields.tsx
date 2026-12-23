import { SelectField, TextAreaField } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import { MAX_TEXT_LENGTH } from '../data/layerLimits';
import { textFonts } from '../data/textFonts';
import type { LayerChanges, TextLayer } from '../types/layer';

interface TextFieldsProps {
  readonly layer: TextLayer;
  readonly onChange: (changes: LayerChanges) => void;
}

const fontOptions = textFonts.map((value) => ({
  value,
  label: messages.layers.fonts[value],
}));
const weightOptions = (['regular', 'bold'] as const).map((value) => ({
  value,
  label: messages.layers.weights[value],
}));
const alignOptions = (['left', 'center', 'right'] as const).map((value) => ({
  value,
  label: messages.layers.alignments[value],
}));

export const TextFields = ({ layer, onChange }: TextFieldsProps) => {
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
        options={fontOptions}
        value={font}
      />
      <SelectField
        disabled={isLocked}
        label={messages.layers.weight}
        onChange={(value) => onChange({ isBold: value === 'bold' })}
        options={weightOptions}
        value={isBold ? 'bold' : 'regular'}
      />
      <SelectField
        disabled={isLocked}
        label={messages.layers.align}
        onChange={(value) => onChange({ align: value })}
        options={alignOptions}
        value={align}
      />
    </>
  );
};
