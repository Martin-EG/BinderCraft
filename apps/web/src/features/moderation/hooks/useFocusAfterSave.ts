import { useEffect, useRef } from 'react';

// A decision removes its button, so the focus would fall back to the start of the page.
export const useFocusAfterSave = <Target extends HTMLElement>(savedAt: number | null) => {
  const targetRef = useRef<Target>(null);

  useEffect(() => {
    if (savedAt !== null) targetRef.current?.focus();
  }, [savedAt]);

  return targetRef;
};
