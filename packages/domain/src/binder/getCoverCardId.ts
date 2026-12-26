import type { Binder } from '../types/binder';
import { listCardIds } from './listCardIds';

export const getCoverCardId = (
  binder: Pick<Binder, 'coverCardId' | 'leaves'>,
): string | null => {
  const { coverCardId } = binder;
  return coverCardId && listCardIds(binder).includes(coverCardId) ? coverCardId : null;
};
