import type { MappedPocket } from '../types/reference';

export const createPocket = (overrides: Partial<MappedPocket> = {}): MappedPocket => ({
  areaMm: { x: 0, y: 0, width: 66, height: 91 },
  fileName: null,
  pocket: 1,
  position: { row: 0, column: 0 },
  status: 'unused',
  ...overrides,
});
