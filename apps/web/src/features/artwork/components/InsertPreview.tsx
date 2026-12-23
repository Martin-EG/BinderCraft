import type { ArtworkFraming, CropWindow, SizeMm } from '@bindercraft/geometry';
import { getCoverRect, toRelativeRect } from '@bindercraft/geometry';
import { useImageStatus } from '@bindercraft/shared/images';
import { Skeleton } from '@bindercraft/shared/ui';
import { InsertFrame } from '@features/common/components/InsertFrame';
import { InsertImage } from '@features/common/components/InsertFrame.styles';

interface PreviewImage {
  readonly source: Pick<ImageBitmap, 'height' | 'width'>;
  readonly url: string;
}

interface InsertPreviewProps {
  readonly aperture: SizeMm;
  readonly cropWindow: CropWindow;
  readonly framing: ArtworkFraming;
  readonly image: PreviewImage;
  readonly masterMm: SizeMm;
}

export const InsertPreview = ({
  aperture,
  cropWindow,
  framing,
  image,
  masterMm,
}: InsertPreviewProps) => {
  const { onError, onLoad, status } = useImageStatus(image.url);
  const { originMm, trim } = cropWindow;
  const cover = getCoverRect(image.source, masterMm, framing);
  const imageRect = toRelativeRect(
    { ...cover, x: cover.x - originMm.x, y: cover.y - originMm.y },
    trim,
  );

  return (
    <InsertFrame aperture={aperture} trim={trim}>
      {status === 'loading' ? <Skeleton /> : null}
      <InsertImage
        $rect={imageRect}
        alt=""
        loading="lazy"
        onError={onError}
        onLoad={onLoad}
        src={image.url}
      />
    </InsertFrame>
  );
};
