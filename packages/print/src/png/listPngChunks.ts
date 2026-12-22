const SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
const CHUNK_OVERHEAD = 12;

interface PngChunk {
  readonly type: string;
  readonly start: number;
  readonly end: number;
}

export const listPngChunks = (bytes: Uint8Array): PngChunk[] => {
  if (SIGNATURE.some((value, index) => bytes[index] !== value)) {
    throw new Error('File is not a PNG');
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const chunks: PngChunk[] = [];
  let start = SIGNATURE.length;
  while (start < bytes.length) {
    const hasHeader = start + CHUNK_OVERHEAD <= bytes.length;
    const end = hasHeader ? start + CHUNK_OVERHEAD + view.getUint32(start) : Infinity;
    if (end > bytes.length) throw new Error('PNG is truncated');
    chunks.push({
      type: String.fromCharCode(...bytes.subarray(start + 4, start + 8)),
      start,
      end,
    });
    start = end;
  }
  return chunks;
};
