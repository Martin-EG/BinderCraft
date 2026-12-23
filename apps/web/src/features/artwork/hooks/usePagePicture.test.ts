import { act, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { createPagePicture } from '../data/createPagePicture';
import { downloadFile } from '../data/downloadFile';
import { usePagePicture } from './usePagePicture';

vi.mock('../data/createPagePicture');
vi.mock('../data/downloadFile');

it('downloads the finished picture', async () => {
  const file = { bytes: new Uint8Array(), mimeType: 'image/png', name: 'page.png' };
  vi.mocked(createPagePicture).mockResolvedValue(file);
  const picture = {
    art: { height: 7, left: 0, top: 0, width: 5 },
    card: { pocket: 1, left: 0, top: 0, right: 5, bottom: 7 },
    height: 7,
    otherCards: [],
    url: 'https://files/card',
    width: 5,
  };
  const { result } = renderFeatureHook(usePagePicture);
  act(() => result.current.mutate(picture));

  await waitFor(() => expect(downloadFile).toHaveBeenCalledWith(file));
  expect(createPagePicture).toHaveBeenCalledWith(picture);
});
