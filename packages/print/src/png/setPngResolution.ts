import type { FileBytes } from '../types/print';
import { getCrc32 } from './getCrc32';
import { listPngChunks } from './listPngChunks';

const METERS_PER_INCH = 0.0254;
const SIGNATURE_LENGTH = 8;
const PIXELS_PER_METER_UNIT = 1;

const createResolutionChunk = (ppi: number): Uint8Array => {
  const chunk = new Uint8Array(21);
  const view = new DataView(chunk.buffer);
  const pixelsPerMeter = Math.round(ppi / METERS_PER_INCH);
  view.setUint32(0, 9);
  chunk.set(new TextEncoder().encode('pHYs'), 4);
  view.setUint32(8, pixelsPerMeter);
  view.setUint32(12, pixelsPerMeter);
  view.setUint8(16, PIXELS_PER_METER_UNIT);
  view.setUint32(17, getCrc32(chunk.subarray(4, 17)));
  return chunk;
};

export const setPngResolution = (bytes: Uint8Array, ppi: number): FileBytes => {
  const [header, ...chunks] = listPngChunks(bytes)
    .filter(({ type }) => type !== 'pHYs')
    .map(({ end, start }) => bytes.subarray(start, end));
  const parts = [
    bytes.subarray(0, SIGNATURE_LENGTH),
    ...(header ? [header] : []),
    createResolutionChunk(ppi),
    ...chunks,
  ];
  const result = new Uint8Array(parts.reduce((total, { length }) => total + length, 0));
  let offset = 0;
  parts.forEach((part) => {
    result.set(part, offset);
    offset += part.length;
  });
  return result;
};
