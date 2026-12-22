import { describe, expect, it } from 'vitest';

import { createTextLayer } from '../testing/createTextLayer';
import { layoutText } from './layoutText';

describe('layoutText', () => {
  it('stacks lines and uses the widest one', () => {
    const wide = layoutText(createTextLayer({ content: 'Long line' }));
    const both = layoutText(createTextLayer({ content: 'Hi\nLong line' }));

    expect(both.width).toBe(wide.width);
    expect(both.height).toBe(wide.height * 2);
    expect(both.lines.map(({ text }) => text)).toEqual(['Hi', 'Long line']);
    expect(both.lines[1]?.baseline).toBeCloseTo(
      (wide.lines[0]?.baseline ?? 0) + wide.height,
    );
  });

  it.each([
    ['left', 0],
    ['center', 0.5],
    ['right', 1],
  ] as const)('anchors %s text', (align, share) => {
    const { anchor, width } = layoutText(createTextLayer({ align }));

    expect(anchor).toBeCloseTo(width * share);
  });

  it('keeps an area while the text is empty', () => {
    expect(layoutText(createTextLayer({ content: '' })).width).toBe(1);
  });
});
