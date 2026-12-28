const BYTES_PER_MEGABYTE = 1_000_000;

// Rounding up never shows an empty account while files are stored.
export const toMegabytes = (bytes: number): number =>
  Math.ceil(bytes / BYTES_PER_MEGABYTE);
