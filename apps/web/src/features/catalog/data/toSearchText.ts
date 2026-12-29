const ACCENTS = /[\u0300-\u036f]/g;

export const toSearchText = (text: string): string =>
  text.normalize('NFD').replace(ACCENTS, '').toLowerCase();
