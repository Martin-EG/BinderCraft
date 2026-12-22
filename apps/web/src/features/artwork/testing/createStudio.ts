import type { StudioState } from '../types/studio';
import { createEditedLayer } from './createEditedLayer';
import { testDesign } from './designFixture';

export const createStudio = (overrides: Partial<StudioState> = {}): StudioState => ({
  gapMode: testDesign.gapMode,
  layers: [createEditedLayer()],
  region: testDesign.region,
  selectedId: 'layer',
  ...overrides,
});
