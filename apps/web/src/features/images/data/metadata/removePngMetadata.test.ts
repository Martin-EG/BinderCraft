import { describe, expect, it } from 'vitest';

import { getCrc32 } from '@bindercraft/print/checksum';

import {
  createExif,
  createPngChunk,
  joinParts,
  SECRET,
} from '../../testing/metadataFixtures';
import { createOrientationExif } from './createOrientationExif';
import { removePngMetadata } from './removePngMetadata';

const SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
const HEADER = createPngChunk('IHDR', [1, 2]);
const COLORS = createPngChunk('iCCP', 'colors');
const PIXELS = createPngChunk('IDAT', [5, 6, 7]);
const END = createPngChunk('IEND', []);

const clean = (...parts: number[][]) =>
  joinParts(removePngMetadata(new Uint8Array(parts.flat())));

describe('removePngMetadata', () => {
  it('keeps the picture and its colors without any other data', () => {
    const cleaned = clean(
      SIGNATURE,
      HEADER,
      COLORS,
      createPngChunk('eXIf', createExif(1)),
      createPngChunk('tEXt', SECRET),
      createPngChunk('iTXt', SECRET),
      createPngChunk('tIME', [1]),
      PIXELS,
      END,
      createPngChunk('IDAT', SECRET),
    );

    expect(cleaned).toEqual([SIGNATURE, HEADER, COLORS, PIXELS, END].flat());
  });

  it('keeps only the orientation of a turned photo', () => {
    const cleaned = clean(
      SIGNATURE,
      HEADER,
      PIXELS,
      createPngChunk('eXIf', createExif(6)),
      END,
    );
    const chunk = createPngChunk('eXIf', [...createOrientationExif(6)]).slice(0, -4);
    const checksum = new DataView(new ArrayBuffer(4));
    checksum.setUint32(0, getCrc32(new Uint8Array(chunk).subarray(4)));

    expect(cleaned).toEqual(
      [
        SIGNATURE,
        HEADER,
        chunk,
        [...new Uint8Array(checksum.buffer)],
        PIXELS,
        END,
      ].flat(),
    );
  });

  it('accepts a file that is cut inside its pixels', () => {
    const cut = [SIGNATURE, HEADER, PIXELS.slice(0, 10)];

    expect(clean(...cut)).toEqual(cut.flat());
    expect(clean(SIGNATURE)).toEqual(SIGNATURE);
  });
});
