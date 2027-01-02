export const readPixel = (
  canvas: HTMLCanvasElement,
  x: number,
  y: number,
): readonly number[] => [
  ...(canvas.getContext('2d')?.getImageData(x, y, 1, 1).data.slice(0, 3) ?? []),
];
