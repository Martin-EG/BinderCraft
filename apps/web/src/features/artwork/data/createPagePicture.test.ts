import { loadImage } from '@napi-rs/canvas';
import { expect, it, vi } from 'vitest';

import { createSplitCanvas } from '../testing/createSplitCanvas';
import { createPagePicture } from './createPagePicture';
import { loadRemoteImage } from './loadRemoteImage';

vi.mock('./loadRemoteImage');

it('puts the card in its exact place on a blank page', async () => {
  vi.mocked(loadRemoteImage).mockResolvedValue(createSplitCanvas(5, 7, ['red']));
  const file = await createPagePicture({
    card: { pocket: 1, left: 10, top: 14, right: 20, bottom: 28 },
    height: 42,
    url: 'https://files/card',
    width: 30,
  });
  const context = createSplitCanvas(30, 42, ['black']).getContext('2d');
  context?.drawImage((await loadImage(file.bytes)) as unknown as CanvasImageSource, 0, 0);
  const read = (x: number, y: number) =>
    [...(context?.getImageData(x, y, 1, 1).data ?? [])].slice(0, 3);

  expect(loadRemoteImage).toHaveBeenCalledWith('https://files/card');
  expect(file.name).toBe('bindercraft-page-picture.png');
  expect(read(10, 14)).toEqual([255, 0, 0]);
  expect(read(19, 27)).toEqual([255, 0, 0]);
  expect(read(9, 14)).toEqual([255, 255, 255]);
  expect(read(20, 28)).toEqual([255, 255, 255]);
});
