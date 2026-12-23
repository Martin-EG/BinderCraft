import { getCoverRect, toRelativeRect } from '@bindercraft/geometry';
import { InsertImage } from '@features/common/components/InsertFrame.styles';
import { toArtworkFraming } from '@features/images/data/toArtworkFraming';
import type { ArtworkImage, FramingPercent } from '@features/images/types/image';
import { cardSize } from '@features/viewer/data/cardSize';
import { useMessages } from '@i18n/useMessages';

import { PhotoFrame } from './CardPhotoPreview.styles';

interface CardPhotoPreviewProps {
  readonly framing: FramingPercent;
  readonly image: Pick<ArtworkImage, 'url'> & {
    readonly source: Pick<ImageBitmap, 'height' | 'width'>;
  };
}

export const CardPhotoPreview = ({ framing, image }: CardPhotoPreviewProps) => {
  const messages = useMessages();
  const cover = getCoverRect(image.source, cardSize, toArtworkFraming(framing));

  return (
    <PhotoFrame $size={cardSize}>
      <InsertImage
        $rect={toRelativeRect(cover, cardSize)}
        alt={messages.cards.photoPreview}
        src={image.url}
      />
    </PhotoFrame>
  );
};
