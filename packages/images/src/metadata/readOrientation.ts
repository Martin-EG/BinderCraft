const ORIENTATION_TAG = 0x0112;
const ENTRY_LENGTH = 12;
const UPRIGHT = 1;
const LAST_ORIENTATION = 8;

export const readOrientation = (exif: Uint8Array): number => {
  const view = new DataView(exif.buffer, exif.byteOffset, exif.byteLength);
  const isLittleEndian = exif[0] === 0x49;
  const hasRoom = (offset: number, length: number) => offset + length <= exif.length;
  if (!hasRoom(0, 8)) return UPRIGHT;

  const directory = view.getUint32(4, isLittleEndian);
  if (!hasRoom(directory, 2)) return UPRIGHT;
  const count = view.getUint16(directory, isLittleEndian);
  for (let index = 0; index < count; index += 1) {
    const entry = directory + 2 + index * ENTRY_LENGTH;
    if (!hasRoom(entry, ENTRY_LENGTH)) return UPRIGHT;
    if (view.getUint16(entry, isLittleEndian) !== ORIENTATION_TAG) continue;
    const orientation = view.getUint16(entry + 8, isLittleEndian);
    const isValid = orientation >= UPRIGHT && orientation <= LAST_ORIENTATION;
    return isValid ? orientation : UPRIGHT;
  }
  return UPRIGHT;
};
