import { expect, it } from 'vitest';

import { textFonts } from './textFonts';
import { textFamilies } from './textStyle';

it('offers every font once', () => {
  expect(textFonts.toSorted()).toEqual(Object.keys(textFamilies).toSorted());
});
