export type CatalogLanguage = 'en' | 'es' | 'ja';

export interface CatalogReference {
  readonly provider: 'tcgdex';
  readonly cardId: string;
  readonly language: CatalogLanguage;
  readonly imageUrl: string | null;
}

export interface Card {
  readonly id: string;
  readonly name: string;
  readonly setName: string;
  readonly collectorNumber: string;
  readonly catalog?: CatalogReference | undefined;
}
