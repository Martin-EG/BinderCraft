import { expect, it } from 'vitest';

import { createOrientationExif } from './createOrientationExif';
import { readOrientation } from './readOrientation';

it('stores only an orientation that can be read again', () => {
  const exif = createOrientationExif(6);

  expect(readOrientation(exif)).toBe(6);
  expect(exif).toHaveLength(26);
});
