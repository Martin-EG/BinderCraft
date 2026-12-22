import type { CatalogReference } from '@bindercraft/domain';

export const isSameCatalogCard = (
  first: CatalogReference | undefined,
  second: CatalogReference | undefined,
): boolean =>
  first !== undefined &&
  first.provider === second?.provider &&
  first.cardId === second.cardId &&
  first.language === second.language;
