import type { RefObject } from 'react';
import { useLayoutEffect, useRef } from 'react';

const returnFocus = (
  panel: RefObject<HTMLElement | null>,
  opener: RefObject<Element | null>,
) => {
  const hasFocus = panel.current?.contains(document.activeElement);
  if (hasFocus && opener.current instanceof HTMLElement)
    opener.current.focus({ preventScroll: true });
};

export const useSheetFocus = (panel: RefObject<HTMLElement | null>, isOpen: boolean) => {
  const opener = useRef<Element | null>(null);

  // React restores the focus after a cleanup, so an update returns it afterwards.
  useLayoutEffect(() => {
    if (isOpen) {
      opener.current = document.activeElement;
      panel.current?.focus({ preventScroll: true });
    } else {
      returnFocus(panel, opener);
    }
  }, [isOpen, panel]);
  useLayoutEffect(() => () => returnFocus(panel, opener), [panel]);
};
