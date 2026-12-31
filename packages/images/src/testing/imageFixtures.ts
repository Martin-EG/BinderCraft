import type { ImageBytes } from '../types/image';
import {
  createJpegSegment,
  createPngChunk,
  createWebp,
  createWebpChunk,
} from './metadataFixtures';

const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
const START = [0xff, 0xd8];
const END = [0xff, 0xd9];
const toUint16 = (value: number) => [value >> 8, value & 255];
const toUint24 = (value: number) => [value & 255, (value >> 8) & 255, value >> 16];

export const createFrame = (width: number, height: number, marker = 0xc0) =>
  createJpegSegment(marker, [8, ...toUint16(height), ...toUint16(width), 0]);
export const JPEG_SCAN = [...createJpegSegment(0xda, [1]), 5, 6];

export const joinJpeg = (...segments: number[][]): ImageBytes =>
  new Uint8Array([...START, ...segments.flat(), ...END]);
export const createJpeg = (width: number, height: number, ...extra: number[][]) =>
  joinJpeg(...extra, createFrame(width, height), JPEG_SCAN);

export const createPngHeader = (width: number, height: number) =>
  createPngChunk('IHDR', [
    ...[0, 0, ...toUint16(width)],
    ...[0, 0, ...toUint16(height)],
    ...[8, 6, 0, 0, 0],
  ]);
export const joinPng = (...chunks: number[][]): ImageBytes =>
  new Uint8Array([...PNG_SIGNATURE, ...chunks.flat()]);
export const createPng = (width: number, height: number, ...extra: number[][]) =>
  joinPng(
    createPngHeader(width, height),
    ...extra,
    createPngChunk('IDAT', [1]),
    createPngChunk('IEND', []),
  );

export const createWebpCanvas = (width: number, height: number) =>
  createWebpChunk('VP8X', [0, 0, 0, 0, ...toUint24(width - 1), ...toUint24(height - 1)]);
export const createLossyFrame = (width: number, height: number) =>
  createWebpChunk('VP8 ', [
    ...[0, 0, 0, 0x9d, 0x01, 0x2a],
    ...[width & 255, width >> 8, height & 255, height >> 8],
  ]);
export const createLosslessFrame = (width: number, height: number) => {
  const packed = (width - 1) | ((height - 1) << 14);
  const size = [packed, packed >> 8, packed >> 16, packed >> 24].map(
    (byte) => byte & 255,
  );
  return createWebpChunk('VP8L', [0x2f, ...size, 0, 0, 0, 0, 0]);
};
export const createWebpImage = (width: number, height: number, ...extra: number[][]) =>
  createWebp(createWebpCanvas(width, height), createLossyFrame(width, height), ...extra);
