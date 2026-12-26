import type { SizeMm } from '@bindercraft/geometry';

import { wrapText } from './wrapText';

interface FittedTitle {
  readonly lines: readonly string[];
  readonly size: number;
}

export const COVER_LINE_HEIGHT = 1.15;

const LARGEST_SHARE = 0.17;
const SHRINK = 0.95;
const FIRST_FULL_WIDTH_CHARACTER = '\u2e80';

const getCharacterWidth = (character: string): number => {
  if (character >= FIRST_FULL_WIDTH_CHARACTER) return 1;
  return /[A-ZMWmw@]/.test(character) ? 0.8 : 0.58;
};

const estimateWidth = (line: string): number =>
  [...line].reduce((total, character) => total + getCharacterWidth(character), 0);

export const fitCoverTitle = (title: string, { height, width }: SizeMm): FittedTitle => {
  const fit = (size: number): FittedTitle => {
    const isWithinWidth = (line: string) => estimateWidth(line) * size <= width;
    const lines = wrapText(title.trim(), isWithinWidth);
    const isWithinHeight = lines.length * size * COVER_LINE_HEIGHT <= height;
    return isWithinHeight && lines.every(isWithinWidth)
      ? { lines, size }
      : fit(size * SHRINK);
  };
  return fit(width * LARGEST_SHARE);
};
