import { vi } from 'vitest';

const REM_PX = 16;

export const mockScreenWidth = (widthPx: number) =>
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => {
    const minimum = /min-width: ([\d.]+)rem/.exec(query)?.[1];
    const isWide = minimum !== undefined && widthPx >= Number(minimum) * REM_PX;
    return {
      matches: minimum !== undefined && isWide !== query.startsWith('not all'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList;
  });
