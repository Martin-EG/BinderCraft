import { Button } from '@bindercraft/shared/ui';
import { FramingFields } from '@features/artwork/components/FramingFields';
import { ImageField } from '@features/artwork/components/ImageField';
import { useMessages } from '@i18n/useMessages';

import type { useCardPhoto } from '../../hooks/useCardPhoto';
import { Notice } from '../common/Page.styles';
import { PhotoNote } from './CardPhotoFields.styles';
import { CardPhotoPreview } from './CardPhotoPreview';

interface CardPhotoFieldsProps {
  readonly photo: ReturnType<typeof useCardPhoto>;
}

export const CardPhotoFields = ({ photo }: CardPhotoFieldsProps) => {
  const messages = useMessages();
  const { error, framing, hasLoadError, image, isLoading } = photo;
  const loadingNote = isLoading ? (
    <p role="status">{messages.cards.photoLoading}</p>
  ) : null;
  const errorNotice = hasLoadError ? (
    <Notice role="alert">{messages.cards.photoError}</Notice>
  ) : null;
  const cropControls = image ? (
    <>
      <PhotoNote>{messages.cards.photoCrop}</PhotoNote>
      <CardPhotoPreview framing={framing} image={image} />
      <FramingFields disabled={false} framing={framing} onChange={photo.setFraming} />
    </>
  ) : null;
  const canRemove = image !== null || hasLoadError;
  const removeButton = canRemove ? (
    <Button onClick={photo.remove} size="compact" variant="quiet">
      {messages.cards.photoRemove}
    </Button>
  ) : null;

  return (
    <>
      <ImageField error={error} label={messages.cards.photo} onSelect={photo.select} />
      <PhotoNote>{messages.cards.photoPrivacy}</PhotoNote>
      {loadingNote}
      {errorNotice}
      {cropControls}
      {removeButton}
    </>
  );
};
