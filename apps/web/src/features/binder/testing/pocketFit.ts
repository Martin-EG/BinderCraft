import { testTemplate } from '@bindercraft/domain/testing';

import type { PocketFit } from '../types/pocketFit';

export const testFit: PocketFit = {
  aperture: testTemplate.geometry.aperture,
  protector: testTemplate.leaf.protector,
};
