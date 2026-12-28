import { describe, expect, it } from 'vitest';

import {
  createExif,
  createWebp,
  createWebpChunk,
  joinParts,
  SECRET,
} from '../../testing/metadataFixtures';
import { createOrientationExif } from './createOrientationExif';
import { removeWebpMetadata } from './removeWebpMetadata';

const COLOR_FLAG = 0x20;
const EXIF_FLAG = 0x08;
const XMP_FLAG = 0x04;
const COLORS = createWebpChunk('ICCP', 'colors');
const PIXELS = createWebpChunk('VP8 ', [5, 6, 7]);
const createSettings = (flags: number) => createWebpChunk('VP8X', [flags, 0, 0, 0]);

const clean = (...chunks: number[][]) =>
  joinParts(removeWebpMetadata(createWebp(...chunks)));

describe('removeWebpMetadata', () => {
  it('keeps the picture and its colors without any other data', () => {
    const cleaned = clean(
      createSettings(COLOR_FLAG | EXIF_FLAG | XMP_FLAG),
      COLORS,
      PIXELS,
      createWebpChunk('EXIF', createExif(1)),
      createWebpChunk('XMP ', SECRET),
      createWebpChunk('NOTE', SECRET),
    );

    expect(cleaned).toEqual([...createWebp(createSettings(COLOR_FLAG), COLORS, PIXELS)]);
  });

  it('keeps only the orientation of a turned photo', () => {
    const cleaned = clean(
      createSettings(EXIF_FLAG | XMP_FLAG),
      PIXELS,
      createWebpChunk('EXIF', createExif(6)),
    );

    expect(cleaned).toEqual([
      ...createWebp(
        createSettings(EXIF_FLAG),
        PIXELS,
        createWebpChunk('EXIF', [...createOrientationExif(6)]),
      ),
    ]);
  });

  it('adds no orientation to a simple file that cannot declare it', () => {
    expect(clean(PIXELS, createWebpChunk('EXIF', createExif(6)))).toEqual([
      ...createWebp(PIXELS),
    ]);
  });

  it('accepts settings that are cut', () => {
    expect(clean(createWebpChunk('VP8X', []))).toEqual([
      ...createWebp(createWebpChunk('VP8X', [])),
    ]);
  });
});
