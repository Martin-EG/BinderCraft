type VisibleArea = Pick<VisualViewport, 'height' | 'offsetTop' | 'scale'>;

export const getKeyboardInset = (
  pageHeight: number,
  visibleArea: VisibleArea | null,
): number => {
  // A zoomed page also shows a smaller area, without a keyboard.
  if (!visibleArea || visibleArea.scale > 1.01) return 0;
  return Math.max(0, Math.round(pageHeight - visibleArea.height - visibleArea.offsetTop));
};
