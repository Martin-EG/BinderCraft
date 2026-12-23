import { getCoverRect, toRelativeRect } from '@bindercraft/geometry';
import { toArtworkFraming } from '@features/artwork/data/toArtworkFraming';
import type { ArtworkImage, FramingPercent } from '@features/artwork/types/artwork';
import { InsertImage } from '@features/common/components/InsertFrame.styles';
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
