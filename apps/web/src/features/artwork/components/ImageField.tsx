import { FileField } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import type { ImageErrorCode } from '../types/artwork';

interface ImageFieldProps {
  readonly error: ImageErrorCode | null;
  readonly label: string;
  readonly onSelect: (file: File) => void;
}

export const ImageField = ({ error, label, onSelect }: ImageFieldProps) => (
  <FileField
    accept="image/jpeg,image/png,image/webp"
    browseLabel={messages.artwork.imageBrowse}
    dropLabel={messages.artwork.imageDrop}
    error={error ? messages.artwork.imageErrors[error] : undefined}
    hint={messages.artwork.imageHint}
    label={label}
    onSelect={onSelect}
    separatorLabel={messages.artwork.imageOr}
  />
);
