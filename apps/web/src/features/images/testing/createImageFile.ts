const PNG_HEADER = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 0]);

export const createImageFile = (): File =>
  new File([PNG_HEADER], 'art.png', { type: 'image/png' });
