export type ArtDirection = 'creative' | 'enhanced' | 'faithful';
export type CardExtent = 'artwork' | 'scenery';
export type ArtExtent = CardExtent | 'original' | 'reference';

export interface ArtPromptSettings {
  readonly cardPocket: number | null;
  readonly direction: ArtDirection;
  readonly extent: ArtExtent;
  readonly scene: string;
}

export interface CardPromptSettings extends ArtPromptSettings {
  readonly extent: CardExtent;
}

export interface PromptArea {
  readonly bottom: number;
  readonly left: number;
  readonly pocket: number;
  readonly right: number;
  readonly top: number;
}

export interface PromptLayout {
  readonly cards: readonly PromptArea[];
  readonly height: number;
  readonly inserts: readonly PromptArea[];
  readonly width: number;
}

export interface PagePicture {
  readonly art: {
    readonly height: number;
    readonly left: number;
    readonly top: number;
    readonly width: number;
  };
  readonly card: PromptArea;
  readonly height: number;
  readonly otherCards: readonly PromptArea[];
  readonly url: string;
  readonly width: number;
}
