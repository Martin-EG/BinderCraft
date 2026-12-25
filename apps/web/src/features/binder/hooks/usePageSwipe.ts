import type { MouseEvent, PointerEvent } from 'react';
import { useEffect, useRef } from 'react';

import { isBeyondTap } from '@features/viewer/data/isBeyondTap';
import { usePageNavigation } from '@features/workspace/hooks/usePageNavigation';

import { resolveSwipe } from '../data/resolveSwipe';

export const usePageSwipe = () => {
  const { canGoBack, canGoForward, goBack, goForward } = usePageNavigation();
  const gesture = useRef<AbortController | null>(null);
  const hasSwiped = useRef(false);
  useEffect(() => () => gesture.current?.abort(), []);

  const onPointerDown = (start: PointerEvent<HTMLElement>) => {
    gesture.current?.abort();
    hasSwiped.current = false;
    if (!start.isPrimary || start.button !== 0) return;
    const track = start.currentTarget;
    const { signal } = (gesture.current = new AbortController());

    const endGesture = () => {
      gesture.current?.abort();
      track.style.removeProperty('--swipe');
      delete track.dataset.swiping;
      // A touch swipe sends no click, so the next activation must not be ignored.
      setTimeout(() => {
        hasSwiped.current = false;
      });
    };
    const resolve = (event: globalThis.PointerEvent) =>
      resolveSwipe({
        canGoBack,
        canGoForward,
        distance: event.clientX - start.clientX,
        duration: event.timeStamp - start.timeStamp,
        width: track.clientWidth,
      });
    const onMove = (event: globalThis.PointerEvent) => {
      if (!event.isPrimary) return;
      if (!hasSwiped.current) {
        if (!isBeyondTap(start, event)) return;
        const isVertical =
          Math.abs(event.clientY - start.clientY) >
          Math.abs(event.clientX - start.clientX);
        if (isVertical) {
          endGesture();
          return;
        }
        hasSwiped.current = true;
        track.dataset.swiping = '';
      }
      track.style.setProperty('--swipe', `${resolve(event).offset}px`);
    };
    const onUp = (event: globalThis.PointerEvent) => {
      if (!event.isPrimary) return;
      endGesture();
      if (!hasSwiped.current) return;
      const { turn } = resolve(event);
      if (turn === 'back') goBack();
      if (turn === 'forward') goForward();
    };
    window.addEventListener('pointermove', onMove, { signal });
    window.addEventListener('pointerup', onUp, { signal });
    window.addEventListener('pointercancel', endGesture, { signal });
    // A second finger zooms the page instead of turning it.
    const onOtherPointer = (event: globalThis.PointerEvent) => {
      if (event !== start.nativeEvent) endGesture();
    };
    window.addEventListener('pointerdown', onOtherPointer, { signal });
  };

  // A swipe that ends on a pocket must not choose it.
  const onClickCapture = (event: MouseEvent) => {
    if (!hasSwiped.current) return;
    hasSwiped.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  return { onClickCapture, onPointerDown };
};
