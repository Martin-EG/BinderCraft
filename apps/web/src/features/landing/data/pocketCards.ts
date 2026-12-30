import type { CardMotif, PageSide, PocketCardLook } from '../types/art';

type PageCards = readonly (PocketCardLook | null)[];

// Each shape is drawn around the center of the picture of a card.
export const motifPaths: Readonly<Record<CardMotif, string>> = {
  drop: 'M0-13C8-3 10 2 10 6A10 10 0 0 1-10 6C-10 2-8-3 0-13Z',
  leaf: 'M-12 11C-14-6 0-14 13-12C14 4 5 14-7 11L4-3L-9 9Z',
  moon: 'M4-13A13 13 0 1 0 13 6A11 11 0 0 1 4-13Z',
  peak: 'M-18 13L-5-11L2 1L7-6L18 13Z',
  spark: 'M0-14L4-4L14 0L4 4L0 14L-4 4L-14 0L-4-4Z',
};

export const plannedPage: PageCards = [
  { motif: 'peak', tone: 'sky' },
  { motif: 'leaf', tone: 'lime' },
  { motif: 'moon', tone: 'lilac' },
  { motif: 'spark', tone: 'coral' },
  null,
  { motif: 'drop', tone: 'aqua' },
  { motif: 'leaf', tone: 'sun' },
  { motif: 'spark', tone: 'sky' },
  null,
];

export const facingPage: PageCards = [
  { motif: 'drop', tone: 'coral' },
  null,
  { motif: 'spark', tone: 'aqua' },
  { motif: 'moon', tone: 'sky' },
  { motif: 'peak', tone: 'lime' },
  null,
  null,
  { motif: 'drop', tone: 'lilac' },
  { motif: 'leaf', tone: 'coral' },
];

const EMPTY_PAGE: PageCards = Array.from({ length: 9 }, () => null);

export const sceneCards: Readonly<Record<PageSide, PageCards>> = {
  left: EMPTY_PAGE.with(4, { motif: 'moon', tone: 'sun' }),
  right: EMPTY_PAGE.with(1, { motif: 'leaf', tone: 'aqua' }),
};
