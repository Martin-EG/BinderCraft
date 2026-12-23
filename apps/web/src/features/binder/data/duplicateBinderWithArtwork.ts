import type { Binder } from '@bindercraft/domain';
import { duplicateBinder } from '@bindercraft/domain';
import { createId } from '@bindercraft/shared/identity';
import { copyBinderArtwork } from '@features/artwork/data/copyBinderArtwork';

import { binderRepository } from './binderRepository';
import { removeBinderWithArtwork } from './removeBinderWithArtwork';

export const duplicateBinderWithArtwork = async (
  binder: Binder,
  name: string,
): Promise<Binder> => {
  const copy = await binderRepository.save(duplicateBinder(binder, name, createId));
  try {
    await copyBinderArtwork(binder, copy);
    return copy;
  } catch (error) {
    await removeBinderWithArtwork(copy.id).catch(() => undefined);
    throw error;
  }
};
