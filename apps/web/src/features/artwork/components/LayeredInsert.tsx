import type { CropWindow, SizeMm } from '@bindercraft/geometry';
import { InsertFrame } from '@features/common/components/InsertFrame';

import { isShownInPocket } from '../data/isShownInPocket';
import type { EditedLayer } from '../types/layer';
import { Paper } from './InsertPreview.styles';
import { PlacedLayer } from './PlacedLayer';

interface LayeredInsertProps {
  readonly aperture: SizeMm;
  readonly cropWindow: CropWindow;
  readonly layers: readonly EditedLayer[];
  readonly masterMm: SizeMm;
}

export const LayeredInsert = ({
  aperture,
  cropWindow: { originMm, position, trim },
  layers,
  masterMm,
}: LayeredInsertProps) => {
  const insert = { ...originMm, ...trim };
  const visible = layers.filter(
    (layer) => layer.isVisible && isShownInPocket(layer, position),
  );

  return (
    <InsertFrame aperture={aperture} trim={trim}>
      <Paper />
      {visible.map((layer) => (
        <PlacedLayer artboard={masterMm} insert={insert} key={layer.id} layer={layer} />
      ))}
    </InsertFrame>
  );
};
