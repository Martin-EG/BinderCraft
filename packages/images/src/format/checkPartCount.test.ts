import { expect, it } from 'vitest';

import { checkPartCount } from './checkPartCount';
import { listJpegSegments } from './listJpegSegments';
import { listPngChunks } from './listPngChunks';
import { listWebpChunks } from './listWebpChunks';

const damaged = expect.objectContaining({ code: 'damaged' });
const repeat = (part: number[]) =>
  new Uint8Array(part.length * 100_003).map((_, index) => part[index % part.length] ?? 0);

it('accepts the parts of a large picture', () => {
  expect(() => checkPartCount(new Array(100_000))).not.toThrow();
  expect(() => checkPartCount(new Array(100_001))).toThrow(damaged);
});

it('stops reading a file that is made of empty parts', () => {
  expect(() => listJpegSegments(repeat([0xff, 0xdb, 0, 2]))).toThrow(damaged);
  expect(() => listPngChunks(repeat(new Array(12).fill(0)))).toThrow(damaged);
  expect(() => listWebpChunks(repeat(new Array(8).fill(0)))).toThrow(damaged);
});
