const MM_PER_INCH = 25.4;

export const mmToPixels = (mm: number, ppi: number): number =>
  Math.round((mm * ppi) / MM_PER_INCH);
