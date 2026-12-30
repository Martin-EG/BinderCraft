import { expect, it } from 'vitest';

import { createPinePath } from './createPinePath';

it('stacks three triangles from the ground to the tip', () => {
  expect(createPinePath({ base: 100, height: 50, x: 20 })).toBe(
    'M8 100L20 72.5L32 100ZM10.5 86L20 60L29.5 86ZM13.5 72.5L20 50L26.5 72.5Z',
  );
});
