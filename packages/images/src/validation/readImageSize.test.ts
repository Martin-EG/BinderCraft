import { describe, expect, it } from 'vitest';

import { createJpeg, createPng, createWebpImage } from '../testing/imageFixtures';
import { readImageSize } from './readImageSize';

describe('readImageSize', () => {
  it.each([
    ['jpeg', createJpeg],
    ['png', createPng],
    ['webp', createWebpImage],
  ] as const)('reads %s files', (format, createFile) => {
    expect(readImageSize(createFile(30, 20), format)).toEqual({ height: 20, width: 30 });
  });

  it.each([
    [0, 20],
    [30, 0],
  ])('rejects a picture of %i by %i', (width, height) => {
    expect(readImageSize(createPng(width, height), 'png')).toBeNull();
  });
});
