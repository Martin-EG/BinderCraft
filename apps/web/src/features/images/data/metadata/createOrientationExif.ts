import type { ImageBytes } from '../../types/image';

const SHORT_TYPE = 3;

export const createOrientationExif = (orientation: number): ImageBytes => {
  const exif = new Uint8Array(26);
  const view = new DataView(exif.buffer);
  exif.set([0x4d, 0x4d, 0x00, 0x2a]);
  view.setUint32(4, 8);
  view.setUint16(8, 1);
  view.setUint16(10, 0x0112);
  view.setUint16(12, SHORT_TYPE);
  view.setUint32(14, 1);
  view.setUint16(18, orientation);
  return exif;
};
