import type { Binder, CoverDesign } from '../types/binder';

export const setCover = (
  binder: Binder,
  { coverCardId, coverColor, hasCoverTitle }: CoverDesign,
): Binder => ({ ...binder, coverCardId, coverColor, hasCoverTitle });
