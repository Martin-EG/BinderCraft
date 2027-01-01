import { describe, expect, it } from 'vitest';

import { getTextureImageBytes, getTextureStorageBytes } from './getTextureBytes';

describe('texture bytes', () => {
  it('counts reserved storage and its smaller copies', () => {
    expect(getTextureStorageBytes([0, 1, 0, 10, 10])).toBe(400);
    expect(getTextureStorageBytes([0, 4, 0, 30, 10])).toBe(1600);
  });

  it('counts an uploaded picture or raw pixels', () => {
    expect(getTextureImageBytes([0, 0, 0, 0, 0, { width: 5, height: 2 }])).toBe(40);
    expect(getTextureImageBytes([0, 0, 0, 3, 2, 0, 0, 0, null])).toBe(24);
  });

  it('ignores the smaller copies uploaded one by one', () => {
    expect(getTextureImageBytes([0, 1, 0, 0, 0, { width: 5, height: 2 }])).toBe(0);
  });
});
