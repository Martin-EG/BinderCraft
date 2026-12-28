const EXIF = [
  ...Buffer.from('Exif\0\0MM\0*'),
  ...[0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0, 0, 0, 0, 0],
];

export const addPhotoData = (jpeg: Buffer, hiddenText: string): Buffer => {
  const content = Buffer.concat([Buffer.from(EXIF), Buffer.from(hiddenText)]);
  const header = Buffer.from([0xff, 0xe1, 0, content.length + 2]);
  return Buffer.concat([jpeg.subarray(0, 2), header, content, jpeg.subarray(2)]);
};
