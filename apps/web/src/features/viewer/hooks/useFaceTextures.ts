import { useMemo } from 'react';

import type { FaceSide } from '@bindercraft/domain';
import { getFaceGeometry } from '@bindercraft/domain';
import type { PocketGridGeometry } from '@bindercraft/geometry';

import { drawPage } from '../data/drawPage';
import { drawSleeve } from '../data/drawSleeve';
import type { FaceTextures } from '../types/viewer';
import { useCanvasTexture } from './useCanvasTexture';
import { useSceneColors } from './useSceneColors';

export const useFaceTextures = (
  geometry: PocketGridGeometry,
  side: FaceSide,
): FaceTextures => {
  const colors = useSceneColors();
  const page = useMemo(
    () => drawPage(getFaceGeometry(geometry, side), colors),
    [colors, geometry, side],
  );
  const sleeve = useMemo(
    () => drawSleeve(getFaceGeometry(geometry, side), colors),
    [colors, geometry, side],
  );
  const pageTexture = useCanvasTexture(page);
  const sleeveTexture = useCanvasTexture(sleeve);

  return useMemo(
    () => ({ page: pageTexture, sleeve: sleeveTexture }),
    [pageTexture, sleeveTexture],
  );
};
