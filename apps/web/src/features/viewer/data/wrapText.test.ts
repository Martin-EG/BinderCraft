import { describe, expect, it } from 'vitest';

import { wrapText } from './wrapText';

const fits = (line: string) => line.length <= 10;

describe('wrapText', () => {
  it('fills each line before starting another', () => {
    expect(wrapText('One two three four', fits)).toEqual(['One two', 'three four']);
  });

  it('keeps a long word whole', () => {
    expect(wrapText('Extraordinary fox', fits)).toEqual(['Extraordinary', 'fox']);
  });
});
