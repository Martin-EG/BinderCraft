export const normalizeCardNumber = (number: string): string =>
  number.toUpperCase().replace(/^([A-Z]*)0+(?=\d)/, '$1');
