const BYTES_PER_PIXEL = 4;
const MIPMAPS = 4 / 3;

const isSized = (value: unknown): value is { height: number; width: number } =>
  typeof value === 'object' && value !== null && 'width' in value && 'height' in value;

export const getTextureStorageBytes = ([, levels, , width, height]: readonly unknown[]) =>
  Number(width) * Number(height) * BYTES_PER_PIXEL * (Number(levels) > 1 ? MIPMAPS : 1);

export const getTextureImageBytes = (parameters: readonly unknown[]): number => {
  if (parameters[1] !== 0) return 0;
  const source = parameters.at(-1);
  if (parameters.length === 6 && isSized(source)) {
    return source.width * source.height * BYTES_PER_PIXEL;
  }
  return Number(parameters[3]) * Number(parameters[4]) * BYTES_PER_PIXEL;
};
