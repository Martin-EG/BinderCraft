const MM_PER_INCH = 25.4;

export const getEffectivePpi = (sourcePixels: number, printedMm: number): number =>
  Math.floor((sourcePixels * MM_PER_INCH) / printedMm + 1e-6);
