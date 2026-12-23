import type { Page } from '@playwright/test';

interface BoardSize {
  readonly columns: number;
  readonly rows: number;
}

// A different color in each corner reveals a mirrored or rotated picture.
export const createCornerBoard = async (page: Page, size: BoardSize): Promise<Buffer> => {
  const dataUrl = await page.evaluate(({ columns, rows }) => {
    const cell = 120;
    const canvas = document.createElement('canvas');
    canvas.width = columns * cell * 5;
    canvas.height = rows * cell * 7;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is unavailable');
    for (let y = 0; y < canvas.height; y += cell) {
      for (let x = 0; x < canvas.width; x += cell) {
        const isDark = (x + y) % (cell * 2) === 0;
        context.fillStyle = isDark ? 'rgb(20, 40, 120)' : 'rgb(250, 190, 60)';
        context.fillRect(x, y, cell, cell);
      }
    }
    const corner = cell * 2;
    const right = canvas.width - corner;
    const bottom = canvas.height - corner;
    const corners = [
      { color: 'rgb(220, 40, 40)', x: 0, y: 0 },
      { color: 'rgb(40, 160, 80)', x: right, y: 0 },
      { color: 'rgb(140, 60, 200)', x: 0, y: bottom },
      { color: 'rgb(240, 240, 240)', x: right, y: bottom },
    ];
    for (const { color, x, y } of corners) {
      context.fillStyle = color;
      context.fillRect(x, y, corner, corner);
    }
    return canvas.toDataURL('image/png');
  }, size);
  return Buffer.from(dataUrl.split(',')[1] ?? '', 'base64');
};
