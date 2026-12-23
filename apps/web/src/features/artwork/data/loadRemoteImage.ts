export const loadRemoteImage = async (url: string): Promise<CanvasImageSource> => {
  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.src = url;
  await image.decode();
  return image;
};
