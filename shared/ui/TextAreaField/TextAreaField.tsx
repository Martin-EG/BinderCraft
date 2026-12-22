import { useId } from 'react';

import { Field, Label } from '../TextField/TextField.styles';
import { TextArea } from './TextAreaField.styles';
import type { TextAreaFieldProps } from './TextAreaField.types';

export const TextAreaField = ({
  label,
  rows = 3,
  ...textAreaProps
}: TextAreaFieldProps) => {
  const inputId = useId();

  return (
    <Field>
      <Label htmlFor={inputId}>{label}</Label>
      <TextArea {...textAreaProps} id={inputId} rows={rows} />
    </Field>
  );
};
