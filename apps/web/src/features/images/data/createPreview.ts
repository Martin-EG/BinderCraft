import { imageLimits } from '@bindercraft/images';

const JPEG_QUALITY = 0.85;

export const createPreview = async (
  source: ImageBitmap | HTMLCanvasElement,
): Promise<Blob> => {
  const scale = Math.min(
    1,
    imageLimits.preview.edge / Math.max(source.width, source.height),
  );
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const context = canvas.getContext('2d', { colorSpace: 'srgb' });
  if (!context) throw new Error('Canvas is unavailable');
  context.fillStyle = 'white';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY);
  });
  if (!blob) throw new Error('Preview encoding failed');
  return blob;
};
