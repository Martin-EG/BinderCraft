export type CatalogLanguage = 'en' | 'es' | 'ja';

export interface CatalogReference {
  readonly provider: 'tcgdex';
  readonly cardId: string;
  readonly language: CatalogLanguage;
  readonly imageUrl: string | null;
}

export interface CardPhoto {
  readonly assetId: string;
  readonly framing: {
    readonly zoom: number;
    readonly horizontal: number;
    readonly vertical: number;
  };
}

export interface Card {
  readonly id: string;
  readonly name: string;
  readonly setName: string;
  readonly collectorNumber: string;
  readonly game?: string | undefined;
  readonly catalog?: CatalogReference | undefined;
  readonly photo?: CardPhoto | undefined;
}
