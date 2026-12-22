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
  readonly listCards: (
    language: CatalogLanguage,
    filter: { readonly name: string; readonly setId: string },
  ) => Promise<CatalogCard[]>;
  readonly listSets: (language: CatalogLanguage) => Promise<CatalogSet[]>;
}
