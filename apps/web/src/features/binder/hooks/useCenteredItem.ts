import { useEffect, useRef } from 'react';

// Scrolling the list itself keeps the rest of the page in place.
export const useCenteredItem = <Container extends HTMLElement>(index: number) => {
  const container = useRef<Container>(null);

  useEffect(() => {
    const list = container.current;
    const item = list?.children[index];
    if (!list || !(item instanceof HTMLElement)) return;
    list.scrollLeft = item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2;
  }, [index]);

  return container;
};
