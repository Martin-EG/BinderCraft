export const wrapText = (text: string, fits: (line: string) => boolean): string[] =>
  text.split(/\s+/).reduce<string[]>((lines, word) => {
    const current = lines.at(-1);
    const extended = current === undefined ? word : `${current} ${word}`;
    if (current === undefined || !fits(extended)) return [...lines, word];
    return [...lines.slice(0, -1), extended];
  }, []);
