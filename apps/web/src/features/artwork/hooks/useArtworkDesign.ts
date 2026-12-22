import { useState } from 'react';

import type { Binder, PageFace } from '@bindercraft/domain';
import { getFaceGeometry, getTemplate } from '@bindercraft/domain';
import type { PocketPosition } from '@bindercraft/geometry';
import type { GapMode } from '@bindercraft/print';

import { createArtworkPlan } from '../data/createArtworkPlan';
import { getDefaultSelection } from '../data/getDefaultSelection';
import { toArtworkFraming } from '../data/toArtworkFraming';
import type { FramingPercent } from '../types/artwork';
import type { DesignSettings } from '../types/design';

const initialFraming: FramingPercent = { zoom: 100, horizontal: 50, vertical: 50 };

export const useArtworkDesign = (
  binder: Binder,
  face: PageFace,
  saved: DesignSettings | null = null,
  taken: readonly PocketPosition[] = [],
) => {
  const template = getTemplate(binder.templateKey, binder.templateVersion);
  const geometry = getFaceGeometry(template.geometry, face.side);
  const [region, setRegion] = useState<readonly PocketPosition[]>(
    () => saved?.region ?? getDefaultSelection(face, geometry, taken),
  );
  const [gapMode, setGapMode] = useState<GapMode>(saved?.gapMode ?? 'compensated');
  const [framingPercent, setFramingPercent] = useState(saved?.framing ?? initialFraming);

  const togglePocket = ({ column, row }: PocketPosition) =>
    setRegion((current) => {
      const remaining = current.filter(
        (position) => position.row !== row || position.column !== column,
      );
      return remaining.length < current.length
        ? remaining
        : [...current, { row, column }];
    });

  return {
    framing: toArtworkFraming(framingPercent),
    framingPercent,
    gapMode,
    geometry,
    plan: createArtworkPlan({ face, gapMode, geometry, region }),
    region,
    setFramingPercent,
    setGapMode,
    togglePocket,
  };
};
