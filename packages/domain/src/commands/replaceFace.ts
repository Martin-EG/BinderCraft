import type { Binder } from '../types/binder';
import type { ReplaceFaceCommand } from '../types/command';

export const replaceFace = (
  binder: Binder,
  { face, faceId }: ReplaceFaceCommand,
): Binder => {
  const index = binder.leaves.findIndex((leaf) => leaf[face.side].id === faceId);
  const leaf = binder.leaves[index];
  if (!leaf) return binder;
  return { ...binder, leaves: binder.leaves.with(index, { ...leaf, [face.side]: face }) };
};
