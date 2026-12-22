import type { ChangeEvent } from 'react';
import { useId } from 'react';

import {
  FileContainer,
  FileError,
  FileHint,
  FileInput,
  FileLabel,
} from './FileField.styles';
import type { FileFieldProps } from './FileField.types';

export const FileField = ({ accept, error, hint, label, onSelect }: FileFieldProps) => {
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const errorElement = error ? (
    <FileError id={errorId} role="alert">
      {error}
    </FileError>
  ) : null;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onSelect(file);
  };

  return (
    <FileContainer>
      <FileLabel htmlFor={inputId}>{label}</FileLabel>
      <FileInput
        accept={accept}
        aria-describedby={error ? `${hintId} ${errorId}` : hintId}
        aria-invalid={error ? true : undefined}
        id={inputId}
        onChange={handleChange}
        type="file"
      />
      <FileHint id={hintId}>{hint}</FileHint>
      {errorElement}
    </FileContainer>
  );
};
