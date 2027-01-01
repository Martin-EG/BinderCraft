import type { PageFace } from '@bindercraft/domain';

export type FaceCopyMode = 'cards' | 'artwork' | 'both';

export interface PageFaceCopy {
  readonly mode: FaceCopyMode;
  readonly source: PageFace;
  readonly target: PageFace;
  readonly targetLeafId: string;
}
