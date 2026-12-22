export const createSplitCanvas = (
  width: number,
  height: number,
  colors: readonly string[],
): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is unavailable');
  const stripeWidth = width / colors.length;
  colors.forEach((color, index) => {
    context.fillStyle = color;
    context.fillRect(index * stripeWidth, 0, stripeWidth, height);
  });
  return canvas;
};
