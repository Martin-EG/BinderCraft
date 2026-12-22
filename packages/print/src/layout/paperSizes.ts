import type { SizeMm } from '@bindercraft/geometry';

import type { PaperKey } from '../types/print';

export const paperSizes: Readonly<Record<PaperKey, SizeMm>> = {
  a4: { width: 210, height: 297 },
  letter: { width: 215.9, height: 279.4 },
};
