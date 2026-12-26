import type { Binder, CoverDesign } from '../types/binder';

export const setCover = (
  binder: Binder,
  { coverCardId, coverColor, hasCoverTitle }: CoverDesign,
): Binder => {
  const isUnchanged =
    binder.coverCardId === coverCardId &&
    binder.coverColor === coverColor &&
    binder.hasCoverTitle === hasCoverTitle;
  return isUnchanged ? binder : { ...binder, coverCardId, coverColor, hasCoverTitle };
};
