import type { Binder, PageFace } from '../types/binder';

interface FoundFace {
  readonly face: PageFace;
  readonly leafIndex: number;
}

export const findFace = (
  { leaves }: Pick<Binder, 'leaves'>,
  faceId: string,
): FoundFace | null =>
  leaves
    .flatMap(({ back, front }, leafIndex) => [
      { face: front, leafIndex },
      { face: back, leafIndex },
    ])
    .find(({ face }) => face.id === faceId) ?? null;
