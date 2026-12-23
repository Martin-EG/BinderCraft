import type { DragEvent, PointerEvent, RefObject } from 'react';
import { useEffect, useRef, useState } from 'react';

import type { PocketAddress } from '@bindercraft/domain';
import { isSameAddress } from '@bindercraft/domain';
import { usePlacementSelection } from '@features/workspace/hooks/usePlacementSelection';
import { useSpread } from '@features/workspace/hooks/useSpread';

import { dragPage } from '../data/dragPage';
import { isBeyondTap } from '../data/isBeyondTap';
import { resolvePageDrag } from '../data/resolvePageDrag';
import type { BinderMotion, SceneControls } from '../types/viewer';
import { useCardDrag } from './useCardDrag';

const TURN_FRACTION = 0.45;

export const useBinderGestures = (
  controls: RefObject<SceneControls | null>,
  motion: RefObject<BinderMotion>,
  isOpen: boolean,
) => {
  const { goToSpread, index, total } = useSpread();
  const { activatePocket, selectedAddress } = usePlacementSelection();
  const [dropTarget, setDropTarget] = useState<PocketAddress | null>(null);
  const gesture = useRef<AbortController | null>(null);

  const endGesture = () => {
    gesture.current?.abort();
    gesture.current = null;
    controls.current?.setRotation(true);
    dragPage(motion.current, null);
  };
  useEffect(() => () => gesture.current?.abort(), []);

  const findPocket = (clientX: number, clientY: number): PocketAddress | null => {
    const hit = isOpen ? controls.current?.pickPage(clientX, clientY) : null;
    return hit?.position ? { faceId: hit.faceId, position: hit.position } : null;
  };

  const { cancelCardDrag, isDraggingCard, startCardDrag } = useCardDrag({
    controls,
    findPocket,
    onTarget: setDropTarget,
  });

  const onPointerDown = (start: PointerEvent<HTMLElement>) => {
    if (!start.isPrimary) {
      endGesture();
      cancelCardDrag();
      return;
    }
    const hit = isOpen ? controls.current?.pickPage(start.clientX, start.clientY) : null;
    if (!hit || start.button !== 0) return;
    const { faceId, position } = hit;
    const address = position ? { faceId, position } : null;
    if (address && selectedAddress && isSameAddress(address, selectedAddress)) {
      startCardDrag(start, address);
      return;
    }
    const turnDistance = start.currentTarget.clientWidth * TURN_FRACTION;
    const { signal } = (gesture.current = new AbortController());
    let isDragging = false;
    // A zoomed page stays put so that the same drag can move the view.
    const canTurn = !controls.current?.isZoomed();
    if (canTurn) controls.current?.setRotation(false);

    const resolveDrag = (event: globalThis.PointerEvent) =>
      resolvePageDrag({
        distance: event.clientX - start.clientX,
        side: hit.side,
        spreadCount: total,
        spreadIndex: index,
        turnDistance,
      });
    const onMove = (event: globalThis.PointerEvent) => {
      if (!event.isPrimary) return;
      isDragging ||= isBeyondTap(start, event);
      if (isDragging && canTurn) dragPage(motion.current, resolveDrag(event).position);
    };
    const onUp = (event: globalThis.PointerEvent) => {
      if (!event.isPrimary) return;
      endGesture();
      if (isDragging) {
        if (canTurn) goToSpread(resolveDrag(event).target);
      } else if (address) {
        activatePocket(address);
      }
    };
    window.addEventListener('pointermove', onMove, { signal });
    window.addEventListener('pointerup', onUp, { signal });
    window.addEventListener('pointercancel', endGesture, { signal });
  };

  const onDragOver = (event: DragEvent) => {
    const address = findPocket(event.clientX, event.clientY);
    if (address) event.preventDefault();
    setDropTarget(address);
  };
  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    const address = findPocket(event.clientX, event.clientY);
    setDropTarget(null);
    if (address) activatePocket(address);
  };

  return {
    dropTarget,
    handlers: {
      onDragLeave: () => setDropTarget(null),
      onDragOver,
      onDrop,
      onPointerDown,
    },
    isDraggingCard,
  };
};
