export const SECRET = 'GPS 19.4326 N';

const encode = (text: string): number[] =>
  Array.from(text, (character) => character.charCodeAt(0));

const toUint32 = (value: number): number[] => [
  value >>> 24,
  (value >>> 16) & 255,
  (value >>> 8) & 255,
  value & 255,
];

export const createExif = (orientation: number, isLittleEndian = false): number[] => {
  const order = (bytes: number[]) => (isLittleEndian ? bytes.reverse() : bytes);
  return [
    ...encode(isLittleEndian ? 'II' : 'MM'),
    ...order([0, 42]),
    ...order(toUint32(8)),
    ...order([0, 2]),
    ...order([1, 0x0f]),
    ...order([0, 2]),
    ...order(toUint32(4)),
    ...encode('Cam\0'),
    ...order([1, 0x12]),
    ...order([0, 3]),
    ...order(toUint32(1)),
    ...order([0, orientation]),
    ...[0, 0],
    ...toUint32(0),
    ...encode(SECRET),
  ];
};

export const createJpegSegment = (marker: number, content: number[] | string) => {
  const bytes = typeof content === 'string' ? encode(content) : content;
  const length = bytes.length + 2;
  return [0xff, marker, length >> 8, length & 255, ...bytes];
};

export const createPngChunk = (type: string, content: number[] | string) => {
  const bytes = typeof content === 'string' ? encode(content) : content;
  return [...toUint32(bytes.length), ...encode(type), ...bytes, 1, 2, 3, 4];
};

export const createWebpChunk = (type: string, content: number[] | string) => {
  const bytes = typeof content === 'string' ? encode(content) : content;
  const padding = bytes.length % 2 === 0 ? [] : [0];
  return [...encode(type), ...toUint32(bytes.length).reverse(), ...bytes, ...padding];
};

export const createWebp = (...chunks: number[][]): Uint8Array<ArrayBuffer> => {
  const body = [...encode('WEBP'), ...chunks.flat()];
  return new Uint8Array([...encode('RIFF'), ...toUint32(body.length).reverse(), ...body]);
};

export const joinParts = (parts: readonly Uint8Array[]): number[] =>
  parts.flatMap((part) => [...part]);
