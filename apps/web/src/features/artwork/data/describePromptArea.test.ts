import { expect, it } from 'vitest';

import { describePromptArea } from './describePromptArea';

const size = { height: 100, width: 200 };

it.each([
  [{ left: 0, right: 50, top: 10, bottom: 60 }, 'from x 0 to 50 and y 10 to 60'],
  [{ left: -50, right: 0, top: 0, bottom: 100 }, 'outside the image, to the left'],
  [{ left: 0, right: 50, top: -100, bottom: -5 }, 'outside the image, above'],
  [
    { left: 200, right: 250, top: 100, bottom: 200 },
    'outside the image, below and to the right',
  ],
])('describes %o', (area, expected) => {
  expect(describePromptArea({ ...area, pocket: 1 }, size)).toContain(expected);
});
