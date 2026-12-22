import type { TextAlignment, TextLayout, TextSettings } from '../types/layer';
import { measureTextWidth } from './measureTextWidth';
import { getTextFont, TEXT_UNITS } from './textStyle';

const LINE_HEIGHT = TEXT_UNITS * 1.2;
const FIRST_BASELINE = TEXT_UNITS * 0.93;
const anchorShares: Readonly<Record<TextAlignment, number>> = {
  center: 0.5,
  left: 0,
  right: 1,
};

export const layoutText = (settings: TextSettings): TextLayout => {
  const font = getTextFont(settings);
  const lines = settings.content.split('\n');
  const width = Math.max(1, ...lines.map((line) => measureTextWidth(line, font)));

  return {
    anchor: width * anchorShares[settings.align],
    height: lines.length * LINE_HEIGHT,
    lines: lines.map((text, index) => ({
      baseline: FIRST_BASELINE + index * LINE_HEIGHT,
      text,
    })),
    width,
  };
};
