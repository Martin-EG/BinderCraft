const NUMBER_PARTS = /^([a-z]*)0*(\d+)([a-z]?)$/i;
const USUAL_LENGTH = 3;

// Sets print the same number as 4, 04 or 004, and the catalog compares it as text.
export const listNumberSpellings = (number: string): string[] => {
  const [, prefix = '', digits, suffix = ''] = NUMBER_PARTS.exec(number) ?? [];
  if (!digits) return [number];
  const longest = Math.max(USUAL_LENGTH, digits.length + 1);
  const suffixes = new Set([suffix.toLowerCase(), suffix.toUpperCase()]);

  return Array.from({ length: longest - digits.length + 1 }, (_, zeros) =>
    [...suffixes].map(
      (letter) => `${prefix.toUpperCase()}${'0'.repeat(zeros)}${digits}${letter}`,
    ),
  ).flat();
};
