import { describe, expect, it } from 'vitest';

import { gridFixture } from '../testing/gridFixture';
import { getFaceSize } from './getFaceSize';

describe('getFaceSize', () => {
  it('adds margins, pitches and the last aperture', () => {
    expect(getFaceSize(gridFixture)).toEqual({ width: 232, height: 198 });
  });
});
