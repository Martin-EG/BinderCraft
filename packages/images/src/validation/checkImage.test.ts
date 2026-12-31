import { describe, expect, it } from 'vitest';

import { createJpeg, createPng, createWebpImage } from '../testing/imageFixtures';
import {
  createJpegSegment,
  createPngChunk,
  createWebpChunk,
  SECRET,
} from '../testing/metadataFixtures';
import { checkImage } from './checkImage';
import { imageLimits } from './imageLimits';

const fault = (code: string) => expect.objectContaining({ code });
const encode = (text: string) => new TextEncoder().encode(text);

describe('checkImage', () => {
  it.each([
    ['jpeg', createJpeg(30, 20, createJpegSegment(0xe1, `Exif\0\0${SECRET}`))],
    ['png', createPng(30, 20, createPngChunk('tEXt', SECRET))],
    ['webp', createWebpImage(30, 20, createWebpChunk('XMP ', SECRET))],
  ])('returns a %s file without its hidden data', (format, file) => {
    const image = checkImage(file, 'original');

    expect(image.type).toBe(`image/${format}`);
    expect(image.bytes.length).toBeGreaterThan(0);
    expect(new TextDecoder().decode(image.bytes)).not.toContain(SECRET);
  });

  it.each([
    ['text', encode('hello')],
    ['nothing', new Uint8Array()],
    ['SVG', encode('<svg xmlns="http://www.w3.org/2000/svg"/>')],
    ['HTML', encode('<!doctype html><script>alert(1)</script>')],
    ['GIF', encode('GIF89a')],
  ])('rejects %s', (_, file) => {
    expect(() => checkImage(file, 'original')).toThrow(fault('type'));
  });

  it.each([
    ['JPEG', [0xff, 0xd8, 0xff]],
    ['PNG', [137, 80, 78, 71, 13, 10, 26, 10]],
  ])('rejects text behind the start of a %s file', (_, start) => {
    const file = new Uint8Array([...start, ...encode('<script>alert(1)</script>')]);

    expect(() => checkImage(file, 'original')).toThrow(fault('damaged'));
  });

  it('rejects a small file that opens as an enormous picture', () => {
    expect(checkImage(createPng(10_000, 6_000), 'original')).toBeDefined();
    expect(() => checkImage(createPng(10_000, 6_001), 'original')).toThrow(fault('size'));
  });

  it.each(['original', 'preview'] as const)('limits the bytes of an %s', (role) => {
    const file = new Uint8Array(imageLimits[role].bytes + 1);

    expect(() => checkImage(file, role)).toThrow(fault('size'));
  });

  it('accepts only small JPEG files as previews', () => {
    expect(checkImage(createJpeg(1600, 1600), 'preview')).toBeDefined();
    expect(() => checkImage(createJpeg(1601, 1), 'preview')).toThrow(fault('size'));
    expect(() => checkImage(createPng(30, 20), 'preview')).toThrow(fault('type'));
  });
});
