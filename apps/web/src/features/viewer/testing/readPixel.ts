export const readPixel = (canvas: HTMLCanvasElement, x = 0, y = 0): string => {
  const data = canvas.getContext('2d')?.getImageData(x, y, 1, 1).data ?? [];
  const channels = [...data].slice(0, 3);
  return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
};
