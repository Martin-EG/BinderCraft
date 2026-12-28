import { describe, expect, it } from 'vitest';

import { getImageFormat } from './getImageFormat';

const encode = (text: string) =>
  Uint8Array.from(text, (character) => character.charCodeAt(0));

describe('getImageFormat', () => {
  it.each([
    ['\u00ff\u00d8\u00ff', 'jpeg'],
    ['\u0089PNG', 'png'],
    ['RIFF0000WEBP', 'webp'],
  ])('recognizes %j', (header, format) => {
    expect(getImageFormat(encode(header))).toBe(format);
  });

  it.each(['<svg xmlns=', 'GIF89a', 'RIFF0000WAVE', ''])('rejects %j', (header) => {
    expect(getImageFormat(encode(header))).toBeNull();
  });
});
