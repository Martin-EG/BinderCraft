import type { Card, CatalogLanguage, CatalogReference } from '@bindercraft/domain';

export interface CatalogSet {
  readonly cardTotal: number;
  readonly id: string;
  readonly name: string;
}

export interface CatalogCard {
  readonly id: string;
  readonly imageUrl: string | null;
  readonly name: string;
  readonly number: string;
  readonly setId: string;
}

export interface CatalogPrice {
  readonly amount: number;
  readonly currency: 'EUR' | 'USD';
  readonly source: 'cardmarket' | 'tcgplayer';
}

export interface CatalogPrinting extends Omit<Card, 'catalog' | 'id'> {
  readonly catalog: CatalogReference;
}

export interface CatalogFilters {
  readonly language: CatalogLanguage;
  readonly query: string;
  readonly setId: string;
}

export interface CardQuery {
  readonly name: string;
  readonly number: string | null;
  readonly total: number | null;
}

export interface CatalogProvider {
  readonly getEnglishImages: (
    cardIds: readonly string[],
  ) => Promise<Readonly<Record<string, string>>>;
  readonly listCards: (
    language: CatalogLanguage,
    filter: {
      readonly name: string;
      readonly number: string | null;
      readonly setId: string;
    },
  ) => Promise<CatalogCard[]>;
  readonly getPrice: (
    language: CatalogLanguage,
    cardId: string,
  ) => Promise<CatalogPrice | null>;
  readonly listSets: (language: CatalogLanguage) => Promise<CatalogSet[]>;
}
