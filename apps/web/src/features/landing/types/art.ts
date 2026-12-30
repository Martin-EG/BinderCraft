export type CardTone = 'aqua' | 'coral' | 'lilac' | 'lime' | 'sky' | 'sun';
export type CardMotif = 'drop' | 'leaf' | 'moon' | 'peak' | 'spark';
export type PageSide = 'left' | 'right';

export interface PocketCardLook {
  readonly motif: CardMotif;
  readonly tone: CardTone;
}
