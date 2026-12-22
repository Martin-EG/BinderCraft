import { expect, it } from 'vitest';

import { getTextFont, getTextWeight, TEXT_UNITS, textFamilies } from './textStyle';

it('describes the font of a text layer', () => {
  expect(getTextWeight({ isBold: false })).toBe(400);
  expect(getTextFont({ font: 'figtree', isBold: true })).toBe(
    `700 ${TEXT_UNITS}px ${textFamilies.figtree}`,
  );
  expect(textFamilies.bricolage).toContain('Bricolage Grotesque Variable');
});
