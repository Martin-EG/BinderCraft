import { describe, expect, it } from 'vitest';

import {
  createLosslessFrame,
  createLossyFrame,
  createWebpCanvas,
  createWebpImage,
} from '../testing/imageFixtures';
import { createWebp, createWebpChunk } from '../testing/metadataFixtures';
import { readWebpSize } from './readWebpSize';

const SIZE = { height: 480, width: 640 };
const FRAME = createLossyFrame(640, 480);
const ANIMATION = createWebpChunk('ANMF', [1]);

describe('readWebpSize', () => {
  it.each([
    ['simple', createWebp(FRAME)],
    ['lossless', createWebp(createLosslessFrame(640, 480))],
    ['extended', createWebpImage(640, 480)],
    ['animated', createWebp(createWebpCanvas(640, 480), ANIMATION)],
  ])('reads %s files', (_, file) => {
    expect(readWebpSize(file)).toEqual(SIZE);
  });

  it.each([
    ['no parts', createWebp()],
    ['no picture', createWebp(createWebpCanvas(640, 480))],
    ['another part first', createWebp(createWebpChunk('ICCP', 'colors'), FRAME)],
    ['two pictures', createWebp(FRAME, createLossyFrame(9, 9))],
    ['a hidden larger picture', createWebp(createWebpCanvas(1, 1), FRAME)],
    ['another height', createWebp(createWebpCanvas(640, 1), FRAME)],
    ['cut settings', createWebp(createWebpChunk('VP8X', [0]), ANIMATION)],
  ])('rejects a file with %s', (_, file) => {
    expect(readWebpSize(file)).toBeNull();
  });
});
