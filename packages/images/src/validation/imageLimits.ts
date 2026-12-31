import type { ImageRole } from '../types/image';

interface ImageLimit {
  readonly bytes: number;
  readonly edge: number;
  readonly pixels: number;
}

const MEGABYTE = 1024 * 1024;
const PREVIEW_EDGE = 1600;

export const imageLimits: Readonly<Record<ImageRole, ImageLimit>> = {
  original: { bytes: 30 * MEGABYTE, edge: Infinity, pixels: 60_000_000 },
  preview: { bytes: 8 * MEGABYTE, edge: PREVIEW_EDGE, pixels: PREVIEW_EDGE ** 2 },
};
