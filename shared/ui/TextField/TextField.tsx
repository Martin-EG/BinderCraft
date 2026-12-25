import { useId } from 'react';

import { ErrorText, Field, Input, Label } from './TextField.styles';
import type { TextFieldProps } from './TextField.types';

export const TextField = ({
  error,
  isLabelHidden = false,
  label,
  ...inputProps
}: TextFieldProps) => {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const errorElement = error ? (
    <ErrorText id={errorId} role="alert">
      {error}
    </ErrorText>
  ) : null;

  return (
    <Field>
      <Label $isHidden={isLabelHidden} htmlFor={inputId}>
        {label}
      </Label>
      <Input
        {...inputProps}
        aria-describedby={error ? errorId : undefined}
        aria-invalid={error ? true : undefined}
        id={inputId}
      />
      {errorElement}
    </Field>
  );
};
