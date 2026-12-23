import { standardInsertProfile } from '@bindercraft/print';

import type { PagePicture } from '../types/artPrompt';
import type { DownloadFile } from '../types/artwork';
import { encodePng } from './encodePng';
import { getPaintedArea } from './getPaintedArea';
import { loadRemoteImage } from './loadRemoteImage';

export const createPagePicture = async ({
  card,
  height,
  url,
  width,
}: Pick<PagePicture, 'card' | 'height' | 'url' | 'width'>): Promise<DownloadFile> => {
  const image = await loadRemoteImage(url);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { colorSpace: 'srgb' });
  if (!context) throw new Error('Canvas is unavailable');
  context.fillStyle = 'white';
  context.fillRect(0, 0, width, height);
  context.imageSmoothingQuality = 'high';
  const painted = getPaintedArea(card);
  context.beginPath();
  context.rect(
    painted.left,
    painted.top,
    painted.right - painted.left,
    painted.bottom - painted.top,
  );
  context.clip();
  context.drawImage(
    image,
    card.left,
    card.top,
    card.right - card.left,
    card.bottom - card.top,
  );

  const page = { bottom: height, left: 0, right: width, top: 0 };
  return {
    bytes: await encodePng(canvas, page, standardInsertProfile.ppi),
    mimeType: 'image/png',
    name: 'bindercraft-page-picture.png',
  };
};
