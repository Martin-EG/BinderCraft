import type { Binder } from '@bindercraft/domain';

export const findPageIndex = (
  { leaves }: Pick<Binder, 'leaves'>,
  faceId: string,
): number => leaves.flatMap(({ back, front }) => [front.id, back.id]).indexOf(faceId);
