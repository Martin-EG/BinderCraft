import type { PointerEvent, RefObject } from 'react';
import { useEffect, useRef } from 'react';

import type { SheetDragResult } from './resolveSheetDrag';
import { resolveSheetDrag } from './resolveSheetDrag';

interface SheetDragOptions {
  readonly canExpand: boolean;
  readonly isExpanded: boolean;
  readonly onResult: (result: SheetDragResult) => void;
}

export const useSheetDrag = (
  panel: RefObject<HTMLElement | null>,
  { canExpand, isExpanded, onResult }: SheetDragOptions,
) => {
  const gesture = useRef<AbortController | null>(null);
  useEffect(() => () => gesture.current?.abort(), []);

  return (start: PointerEvent) => {
    const element = panel.current;
    if (!element || !start.isPrimary || start.button !== 0) return;
    const { signal } = (gesture.current = new AbortController());
    const getDistance = (event: globalThis.PointerEvent) => event.clientY - start.clientY;

    const endGesture = () => {
      gesture.current?.abort();
      element.style.removeProperty('--sheet-drag');
      delete element.dataset.dragging;
    };
    const onMove = (event: globalThis.PointerEvent) => {
      if (!event.isPrimary) return;
      element.dataset.dragging = '';
      element.style.setProperty('--sheet-drag', `${Math.max(0, getDistance(event))}px`);
    };
    const onUp = (event: globalThis.PointerEvent) => {
      if (!event.isPrimary) return;
      endGesture();
      onResult(resolveSheetDrag({ canExpand, distance: getDistance(event), isExpanded }));
    };
    window.addEventListener('pointermove', onMove, { signal });
    window.addEventListener('pointerup', onUp, { signal });
    window.addEventListener('pointercancel', endGesture, { signal });
  };
};
