import type { MouseEvent, PointerEvent } from 'react';
import { useRef, useState } from 'react';

import type { CropPlan, PocketGridGeometry, PointMm } from '@bindercraft/geometry';
import { createId } from '@bindercraft/shared/identity';

import { findLayerAt } from '../data/findLayerAt';
import { getArtboardPoint } from '../data/getArtboardPoint';
import { getSnapLines } from '../data/getSnapLines';
import { isShownInPocket } from '../data/isShownInPocket';
import { moveLayer } from '../data/moveLayer';
import { snapLayer } from '../data/snapLayer';
import { toPointerPoint } from '../data/toPointerPoint';
import type { ActiveGuides } from '../types/guides';
import type { EditedLayer } from '../types/layer';
import type { useLayers } from './useLayers';

export interface LayerDragInput {
  readonly geometry: PocketGridGeometry;
  readonly plan: CropPlan | null;
  readonly stack: Pick<ReturnType<typeof useLayers>, 'change' | 'layers' | 'select'>;
}

interface Drag {
  readonly group: string;
  readonly layer: EditedLayer;
  readonly pointerId: number;
  readonly start: PointMm;
  readonly startClient: { readonly x: number; readonly y: number };
}

const SNAP_PX = 6;
const THRESHOLD_PX = 5;

export const useLayerDrag = ({ geometry, plan, stack }: LayerDragInput) => {
  const drag = useRef<Drag | null>(null);
  const hasMoved = useRef(false);
  const [guides, setGuides] = useState<ActiveGuides | null>(null);

  const endDrag = () => {
    drag.current = null;
    setGuides(null);
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    drag.current = null;
    hasMoved.current = false;
    if (!plan) return;
    const start = toPointerPoint(event, event.currentTarget, geometry);
    const point = getArtboardPoint(start, geometry, plan);
    if (!point) return;
    const shown = stack.layers.filter((candidate) =>
      isShownInPocket(candidate, point.position),
    );
    const layer = findLayerAt(shown, point, plan.masterMm);
    if (!layer) return;
    drag.current = {
      group: createId(),
      layer,
      pointerId: event.pointerId,
      start,
      startClient: { x: event.clientX, y: event.clientY },
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!drag.current || !plan || drag.current.pointerId !== event.pointerId) return;
    if (event.buttons === 0) {
      endDrag();
      return;
    }
    const { group, layer, start, startClient } = drag.current;
    if (!hasMoved.current) {
      const { x, y } = startClient;
      const distance = Math.hypot(event.clientX - x, event.clientY - y);
      if (distance < THRESHOLD_PX) return;
      hasMoved.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      stack.select(layer.id);
    }
    const point = toPointerPoint(event, event.currentTarget, geometry);
    const moved = { x: point.x - start.x, y: point.y - start.y };
    const position = moveLayer(layer, plan.masterMm, moved);
    // Holding Alt places a layer freely.
    const tolerance = event.altKey ? -1 : SNAP_PX * point.mmPerPixel;
    const snapped = snapLayer(
      { ...layer, ...position },
      plan.masterMm,
      getSnapLines(plan),
      tolerance,
    );
    setGuides(snapped.guides);
    stack.change(layer.id, snapped.position, group);
  };

  // The browser also sends a click after a drag, which would toggle the pocket.
  const onClickCapture = (event: MouseEvent) => {
    if (hasMoved.current && event.detail > 0) event.stopPropagation();
    hasMoved.current = false;
  };

  return {
    guides,
    handlers: {
      onClickCapture,
      onDragStart: (event: { preventDefault: () => void }) => event.preventDefault(),
      onPointerCancel: endDrag,
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
    },
  };
};
