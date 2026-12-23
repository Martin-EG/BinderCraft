import { loadImage } from '@napi-rs/canvas';
import { expect, it, vi } from 'vitest';

import { createSplitCanvas } from '@features/images/testing/createSplitCanvas';

import { createPagePicture } from './createPagePicture';
import { loadRemoteImage } from './loadRemoteImage';

vi.mock('./loadRemoteImage');

it('puts the card without its frame in its exact place on a blank page', async () => {
  const image = createSplitCanvas(50, 70, ['red', 'blue']) as unknown as HTMLImageElement;
  vi.mocked(loadRemoteImage).mockResolvedValue(image);
  const file = await createPagePicture({
    card: { pocket: 1, left: 100, top: 140, right: 200, bottom: 280 },
    height: 420,
    url: 'https://files/card',
    width: 300,
  });
  const context = createSplitCanvas(300, 420, ['black']).getContext('2d');
  context?.drawImage((await loadImage(file.bytes)) as unknown as CanvasImageSource, 0, 0);
  const read = (x: number, y: number) =>
    [...(context?.getImageData(x, y, 1, 1).data ?? [])].slice(0, 3);

  expect(loadRemoteImage).toHaveBeenCalledWith('https://files/card');
  expect(file.name).toBe('bindercraft-page-picture.png');
  expect(read(104, 144)).toEqual([255, 0, 0]);
  expect(read(147, 210)).toEqual([255, 0, 0]);
  expect(read(152, 210)).toEqual([0, 0, 255]);
  expect(read(195, 275)).toEqual([0, 0, 255]);
  expect(read(103, 144)).toEqual([255, 255, 255]);
  expect(read(196, 276)).toEqual([255, 255, 255]);
});
