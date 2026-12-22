import type { MouseEvent, PointerEvent } from 'react';
import { useRef } from 'react';

import type { CropPlan, PocketGridGeometry, PointMm } from '@bindercraft/geometry';
import { getFaceSize } from '@bindercraft/geometry';
import { createId } from '@features/binder/data/createId';

import { findLayerAt } from '../data/findLayerAt';
import { getArtboardPoint } from '../data/getArtboardPoint';
import { moveLayer } from '../data/moveLayer';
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

const THRESHOLD_PX = 5;

export const useLayerDrag = ({ geometry, plan, stack }: LayerDragInput) => {
  const drag = useRef<Drag | null>(null);
  const hasMoved = useRef(false);

  const toFacePoint = (event: PointerEvent<HTMLElement>): PointMm => {
    const { left, top, width } = event.currentTarget.getBoundingClientRect();
    const mmPerPixel = getFaceSize(geometry).width / width;
    return {
      x: (event.clientX - left) * mmPerPixel,
      y: (event.clientY - top) * mmPerPixel,
    };
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    drag.current = null;
    hasMoved.current = false;
    if (!plan) return;
    const start = toFacePoint(event);
    const point = getArtboardPoint(start, geometry, plan);
    const layer = point && findLayerAt(stack.layers, point, plan.masterMm);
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
      drag.current = null;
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
    const point = toFacePoint(event);
    const moved = { x: point.x - start.x, y: point.y - start.y };
    stack.change(layer.id, moveLayer(layer, plan.masterMm, moved), group);
  };

  const endDrag = () => {
    drag.current = null;
  };

  // The browser also sends a click after a drag, which would toggle the pocket.
  const onClickCapture = (event: MouseEvent) => {
    if (hasMoved.current && event.detail > 0) event.stopPropagation();
    hasMoved.current = false;
  };

  return {
    onClickCapture,
    onDragStart: (event: { preventDefault: () => void }) => event.preventDefault(),
    onPointerCancel: endDrag,
    onPointerDown,
    onPointerMove,
    onPointerUp: endDrag,
  };
};
