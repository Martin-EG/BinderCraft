import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { renderFeature } from '@features/binder/testing/renderFeature';

import { createPagePicture } from '../data/createPagePicture';
import { downloadFile } from '../data/downloadFile';
import { PagePictureField } from './PagePictureField';

vi.mock('../data/createPagePicture');
vi.mock('../data/downloadFile');

it('reports a failure and lets the user try again', async () => {
  vi.mocked(createPagePicture)
    .mockRejectedValueOnce(new Error('Offline'))
    .mockResolvedValue({ bytes: new Uint8Array(), mimeType: 'image/png', name: 'a' });
  const picture = {
    art: { height: 7, left: 0, top: 0, width: 5 },
    card: { pocket: 1, left: 0, top: 0, right: 5, bottom: 7 },
    height: 7,
    otherCards: [],
    url: 'https://files/card',
    width: 5,
  };
  renderFeature(<PagePictureField picture={picture} />);
  const button = screen.getByRole('button', { name: 'Download page picture' });
  await userEvent.click(button);
  await waitFor(() =>
    expect(screen.getByRole('status')).toHaveTextContent('could not be created'),
  );
  expect(downloadFile).not.toHaveBeenCalled();

  await userEvent.click(button);
  await waitFor(() =>
    expect(screen.getByRole('status')).toHaveTextContent('Page picture downloaded'),
  );
});
