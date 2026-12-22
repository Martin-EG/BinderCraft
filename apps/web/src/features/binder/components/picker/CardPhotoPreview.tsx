import { getCoverRect, toRelativeRect } from '@bindercraft/geometry';
import { InsertImage } from '@features/artwork/components/InsertPreview.styles';
import { toArtworkFraming } from '@features/artwork/data/toArtworkFraming';
import type { ArtworkImage, FramingPercent } from '@features/artwork/types/artwork';
import { cardSize } from '@features/viewer/data/cardSize';
import { messages } from '@i18n/messages';

import { PhotoFrame } from './CardPhotoPreview.styles';

interface CardPhotoPreviewProps {
  readonly framing: FramingPercent;
  readonly image: Pick<ArtworkImage, 'url'> & {
    readonly source: Pick<ImageBitmap, 'height' | 'width'>;
  };
}

export const CardPhotoPreview = ({ framing, image }: CardPhotoPreviewProps) => {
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
