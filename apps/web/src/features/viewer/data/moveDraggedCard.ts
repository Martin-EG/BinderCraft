import type { PointerSpot } from '../types/viewer';

// Custom properties move the card without rendering the scene again.
export const moveDraggedCard = (
  surface: HTMLElement,
  { clientX, clientY }: PointerSpot,
): void => {
  const { left, top } = surface.getBoundingClientRect();
  surface.style.setProperty('--drag-x', `${clientX - left}px`);
  surface.style.setProperty('--drag-y', `${clientY - top}px`);
};
