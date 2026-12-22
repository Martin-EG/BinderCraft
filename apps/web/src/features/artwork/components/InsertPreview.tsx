import type { ArtworkFraming, CropWindow, SizeMm } from '@bindercraft/geometry';
import { getCoverRect, toRelativeRect } from '@bindercraft/geometry';

import type { ArtworkImage } from '../types/artwork';
import { InsertImage, InsertWindow } from './InsertPreview.styles';

interface InsertPreviewProps {
  readonly aperture: SizeMm;
  readonly cropWindow: CropWindow;
  readonly framing: ArtworkFraming;
  readonly image: ArtworkImage;
  readonly masterMm: SizeMm;
}

export const InsertPreview = ({
  aperture,
  cropWindow,
  framing,
  image,
  masterMm,
}: InsertPreviewProps) => {
  const { originMm, trim } = cropWindow;
  const cover = getCoverRect(image.source, masterMm, framing);
  const windowRect = toRelativeRect(
    {
      x: (aperture.width - trim.width) / 2,
      y: (aperture.height - trim.height) / 2,
      ...trim,
    },
    aperture,
  );
  const imageRect = toRelativeRect(
    { ...cover, x: cover.x - originMm.x, y: cover.y - originMm.y },
    trim,
  );

  return (
    <InsertWindow $rect={windowRect}>
      <InsertImage $rect={imageRect} alt="" src={image.url} />
    </InsertWindow>
  );
};
