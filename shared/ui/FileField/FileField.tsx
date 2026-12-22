import type { ChangeEvent, MouseEvent } from 'react';
import { useId, useState } from 'react';

import { Icon } from '../Icon';
import {
  BrowseLabel,
  DropPrompt,
  DropZone,
  FileContainer,
  FileError,
  FileHint,
  FileInput,
  FileLabel,
  FileName,
} from './FileField.styles';
import type { FileFieldProps } from './FileField.types';

export const FileField = ({
  accept,
  browseLabel,
  dropLabel,
  error,
  hint,
  isRepeatable = false,
  label,
  onSelect,
  separatorLabel,
}: FileFieldProps) => {
  const inputId = useId();
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const stopDragging = () => setIsDragging(false);
  const errorElement = error ? (
    <FileError id={errorId} role="alert">
      {error}
    </FileError>
  ) : null;
  const prompt = fileName ? (
    <FileName>{fileName}</FileName>
  ) : (
    <DropPrompt>
      <span>{dropLabel}</span>
      <span>{separatorLabel}</span>
    </DropPrompt>
  );

  const allowSameFile = (event: MouseEvent<HTMLInputElement>) => {
    event.currentTarget.value = '';
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!isRepeatable) setFileName(file.name);
    onSelect(file);
  };

  return (
    <FileContainer>
      <FileLabel htmlFor={inputId}>{label}</FileLabel>
      <DropZone $isDragging={isDragging}>
        <Icon name="upload" size="large" />
        {prompt}
        <BrowseLabel $size="compact" $variant="secondary">
          <Icon name="image" />
          {browseLabel}
        </BrowseLabel>
        <FileHint id={hintId}>{hint}</FileHint>
        <FileInput
          accept={accept}
          aria-describedby={error ? `${hintId} ${errorId}` : hintId}
          aria-invalid={error ? true : undefined}
          id={inputId}
          onChange={handleChange}
          onClick={allowSameFile}
          onDragEnter={() => setIsDragging(true)}
          onDragLeave={stopDragging}
          onDrop={stopDragging}
          type="file"
        />
      </DropZone>
      {errorElement}
    </FileContainer>
  );
};
