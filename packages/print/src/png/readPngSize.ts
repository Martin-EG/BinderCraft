import { listPngChunks } from './listPngChunks';

const HEADER_DATA_OFFSET = 8;

export const readPngSize = (bytes: Uint8Array): { width: number; height: number } => {
  const [header] = listPngChunks(bytes);
  if (header?.type !== 'IHDR') throw new Error('PNG has no header');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const dataStart = header.start + HEADER_DATA_OFFSET;
  return { width: view.getUint32(dataStart), height: view.getUint32(dataStart + 4) };
};
