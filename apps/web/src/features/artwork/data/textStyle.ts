import type { TextFont, TextSettings } from '../types/layer';

// Saved text depends on these fonts, so an entry must never change its family.
export const textFamilies: Readonly<Record<TextFont, string>> = {
  bricolage: "'Bricolage Grotesque Variable', sans-serif",
  figtree: "'Figtree Variable', sans-serif",
};

export const TEXT_UNITS = 100;

export const getTextWeight = ({ isBold }: Pick<TextSettings, 'isBold'>): number =>
  isBold ? 700 : 400;

export const getTextFont = (settings: Pick<TextSettings, 'font' | 'isBold'>): string =>
  `${getTextWeight(settings)} ${TEXT_UNITS}px ${textFamilies[settings.font]}`;
