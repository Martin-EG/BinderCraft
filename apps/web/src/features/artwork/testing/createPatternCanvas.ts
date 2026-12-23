export const createPatternCanvas = (
  width: number,
  height: number,
  seed: number,
): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is unavailable');
  let state = seed;
  const next = (limit: number): number => {
    state = (state * 48_271) % 2_147_483_647;
    return state % limit;
  };
  for (let index = 0; index < 90; index += 1) {
    context.fillStyle = `rgb(${next(256)}, ${next(256)}, ${next(256)})`;
    context.fillRect(
      next(width) - width / 10,
      next(height) - height / 10,
      width / 5,
      height / 5,
    );
  }
  return canvas;
};
