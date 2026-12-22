import { describe, expect, it } from 'vitest';

import { isSupportedImage } from './isSupportedImage';

const encode = (text: string) =>
  Uint8Array.from(text, (character) => character.charCodeAt(0));

describe('isSupportedImage', () => {
  it.each(['\u00ff\u00d8\u00ff', '\u0089PNG', 'RIFF0000WEBP'])('accepts %j', (header) => {
    expect(isSupportedImage(encode(header))).toBe(true);
  });

  it.each(['<svg xmlns=', 'GIF89a', 'RIFF0000WAVE', ''])('rejects %j', (header) => {
    expect(isSupportedImage(encode(header))).toBe(false);
  });
});
