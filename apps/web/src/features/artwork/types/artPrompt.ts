export type ArtDirection = 'creative' | 'enhanced' | 'faithful';

export interface ArtPromptSettings {
  readonly cardPocket: number | null;
  readonly direction: ArtDirection;
  readonly scene: string;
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
