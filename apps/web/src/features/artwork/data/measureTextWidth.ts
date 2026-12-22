let context: CanvasRenderingContext2D | null = null;

export const measureTextWidth = (text: string, font: string): number => {
  context ??= document.createElement('canvas').getContext('2d');
  if (!context) throw new Error('Canvas is unavailable');
  context.font = font;
  return context.measureText(text).width;
};
