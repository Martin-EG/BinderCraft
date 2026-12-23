import type { PointerEvent, RefObject } from 'react';
import { useEffect, useRef, useState } from 'react';

import type { PocketAddress } from '@bindercraft/domain';
import { isSameAddress } from '@bindercraft/domain';
import { usePlacementSelection } from '@features/workspace/hooks/usePlacementSelection';

import { isBeyondTap } from '../data/isBeyondTap';
import { moveDraggedCard } from '../data/moveDraggedCard';
import type { SceneControls } from '../types/viewer';

interface CardDragOptions {
  readonly controls: RefObject<SceneControls | null>;
  readonly findPocket: (clientX: number, clientY: number) => PocketAddress | null;
  readonly onTarget: (address: PocketAddress | null) => void;
}

export const useCardDrag = ({ controls, findPocket, onTarget }: CardDragOptions) => {
  const { activatePocket } = usePlacementSelection();
  const [isDraggingCard, setIsDraggingCard] = useState(false);
  const gesture = useRef<AbortController | null>(null);
  useEffect(() => () => gesture.current?.abort(), []);

  const cancelCardDrag = () => {
    if (!gesture.current) return;
    gesture.current.abort();
    gesture.current = null;
    controls.current?.setDragging(true);
    setIsDraggingCard(false);
    onTarget(null);
  };

  const startCardDrag = (start: PointerEvent<HTMLElement>, source: PocketAddress) => {
    const surface = start.currentTarget;
    const { signal } = (gesture.current = new AbortController());
    let isDragging = false;
    controls.current?.setDragging(false);

    const onMove = (event: globalThis.PointerEvent) => {
      if (!event.isPrimary) return;
      isDragging ||= isBeyondTap(start, event);
      if (!isDragging) return;
      moveDraggedCard(surface, event);
      setIsDraggingCard(true);
      onTarget(findPocket(event.clientX, event.clientY));
    };
    const onUp = (event: globalThis.PointerEvent) => {
      if (!event.isPrimary) return;
      cancelCardDrag();
      const target = isDragging ? findPocket(event.clientX, event.clientY) : source;
      const isReturned = isDragging && target && isSameAddress(target, source);
      if (target && !isReturned) activatePocket(target);
    };
    const onKeyDown = ({ key }: KeyboardEvent) => {
      if (key === 'Escape') cancelCardDrag();
    };
    window.addEventListener('pointermove', onMove, { signal });
    window.addEventListener('pointerup', onUp, { signal });
    window.addEventListener('pointercancel', cancelCardDrag, { signal });
    window.addEventListener('keydown', onKeyDown, { signal });
  };

  return { cancelCardDrag, isDraggingCard, startCardDrag };
};
