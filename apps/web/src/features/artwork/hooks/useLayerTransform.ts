import type { PointerEvent } from 'react';
import { useRef } from 'react';

import type { CropPlan, PocketGridGeometry, PointMm } from '@bindercraft/geometry';
import { createId } from '@features/binder/data/createId';

import { getDraggedRotation } from '../data/getDraggedRotation';
import type { CornerIndex } from '../data/resizeByCorner';
import { resizeByCorner } from '../data/resizeByCorner';
import { toPagePoint } from '../data/toPagePoint';
import { toPointerPoint } from '../data/toPointerPoint';
import type { EditedLayer, LayerChanges } from '../types/layer';

export type LayerHandle = CornerIndex | 'rotate';

interface LayerTransformInput {
  readonly geometry: PocketGridGeometry;
  readonly layer: EditedLayer;
  readonly onChange: (id: string, changes: LayerChanges, group: string) => void;
  readonly plan: CropPlan;
}

interface Transform {
  readonly group: string;
  readonly layer: EditedLayer;
  readonly pointerId: number;
  readonly start: PointMm;
}

export const useLayerTransform = ({
  geometry,
  layer,
  onChange,
  plan,
}: LayerTransformInput) => {
  const transform = useRef<Transform | null>(null);

  const toPoint = (event: PointerEvent<HTMLElement>): PointMm =>
    toPointerPoint(event, event.currentTarget.parentElement ?? document.body, geometry);

  const getChanges = (
    handle: LayerHandle,
    { layer: initial, start }: Transform,
    current: PointMm,
    canSnap: boolean,
  ): LayerChanges => {
    const { masterMm } = plan;
    if (handle !== 'rotate') {
      const distance = { x: current.x - start.x, y: current.y - start.y };
      return resizeByCorner(initial, masterMm, handle, distance);
    }
    const center = toPagePoint(
      { x: (masterMm.width * initial.x) / 100, y: (masterMm.height * initial.y) / 100 },
      geometry,
      plan,
    );
    return {
      rotation: getDraggedRotation({
        canSnap,
        center,
        current,
        initial: initial.rotation,
        start,
      }),
    };
  };

  const end = (event: PointerEvent<HTMLElement>) => {
    event.stopPropagation();
    transform.current = null;
  };

  return (handle: LayerHandle) => ({
    onPointerCancel: end,
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      event.stopPropagation();
      if (!event.isPrimary || event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      transform.current = {
        group: createId(),
        layer,
        pointerId: event.pointerId,
        start: toPoint(event),
      };
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      event.stopPropagation();
      const { current } = transform;
      if (current?.pointerId !== event.pointerId) return;
      const changes = getChanges(handle, current, toPoint(event), !event.altKey);
      onChange(current.layer.id, changes, current.group);
    },
    onPointerUp: end,
  });
};
