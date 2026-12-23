import { FileField } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import type { ImageErrorCode } from '../types/artwork';

interface ImageFieldProps {
  readonly error: ImageErrorCode | null;
  readonly isRepeatable?: boolean;
  readonly label: string;
  readonly onSelect: (file: File) => void;
}

export const ImageField = ({ error, isRepeatable, label, onSelect }: ImageFieldProps) => {
  const messages = useMessages();
  return (
    <FileField
      accept="image/jpeg,image/png,image/webp"
      browseLabel={messages.artwork.imageBrowse}
      dropLabel={messages.artwork.imageDrop}
      error={error ? messages.artwork.imageErrors[error] : undefined}
      hint={messages.artwork.imageHint}
      isRepeatable={isRepeatable}
      label={label}
      onSelect={onSelect}
      separatorLabel={messages.artwork.imageOr}
    />
  );
};
