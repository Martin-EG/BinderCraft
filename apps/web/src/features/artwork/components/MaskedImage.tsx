import type { RectMm, SizeMm } from '@bindercraft/geometry';
import { toRelativeRect } from '@bindercraft/geometry';
import { InsertImage } from '@features/common/components/InsertFrame.styles';

import { getMaskedBounds } from '../data/getMaskedBounds';
import { getMaskPoints } from '../data/getMaskPoints';
import type { EditedImageLayer } from '../types/layer';
import { Mask } from './MaskedImage.styles';

interface MaskedImageProps {
  readonly artboard: SizeMm;
  readonly insert: RectMm;
  readonly layer: EditedImageLayer;
}

const moveInto = (rect: RectMm, { x, y }: RectMm): RectMm => ({
  ...rect,
  x: rect.x - x,
  y: rect.y - y,
});

export const MaskedImage = ({ artboard, insert, layer }: MaskedImageProps) => {
  const { box, image } = getMaskedBounds(layer.image.source, artboard, layer);

  return (
    <Mask
      $opacity={layer.opacity}
      $points={getMaskPoints(layer.mask, box)}
      $rect={toRelativeRect(moveInto(box, insert), insert)}
      $rotation={layer.rotation}
    >
      <InsertImage
        $rect={toRelativeRect(moveInto(image, box), box)}
        alt=""
        src={layer.image.url}
      />
    </Mask>
  );
};
