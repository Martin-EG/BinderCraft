import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';
import { createImageFile } from '@features/images/testing/createImageFile';

import { ArtPromptDialog } from './ArtPromptDialog';

it('needs pockets before it offers a prompt', async () => {
  const onClose = vi.fn();
  const onSelectAll = vi.fn();
  const prompt = {
    change: vi.fn(),
    insertCount: 0,
    picture: null,
    settings: { cardPocket: null, direction: 'faithful', extent: 'artwork', scene: '' },
    text: '',
  } as const;
  const onAddImage = vi.fn().mockResolvedValue(true);
  const props = {
    cards: [],
    imageError: null,
    isFull: false,
    onAddImage,
    onClose,
    onSelectAll,
  };
  const { rerender } = renderFeature(<ArtPromptDialog {...props} prompt={prompt} />);
  expect(screen.getByRole('status')).toHaveTextContent(
    'Choose at least one empty pocket',
  );
  expect(screen.queryByRole('textbox', { name: 'Prompt' })).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Use all empty pockets' }));
  expect(onSelectAll).toHaveBeenCalledOnce();

  rerender(
    <ArtPromptDialog {...props} prompt={{ ...prompt, insertCount: 2, text: 'Paint' }} />,
  );
  expect(screen.getByText('The art will cover 2 pockets.')).toBeVisible();
  expect(screen.getByRole('textbox', { name: 'Prompt' })).toHaveValue('Paint');
  expect(screen.queryByRole('button', { name: 'Download page picture' })).toBeNull();
  expect(screen.queryByText(/refuses because of copyright/)).toBeNull();

  const picture = {
    art: { height: 7, left: 0, top: 0, width: 5 },
    card: { pocket: 5, left: 0, top: 0, right: 5, bottom: 7 },
    height: 7,
    otherCards: [],
    url: 'https://files/card',
    width: 5,
  };
  const settings = { ...prompt.settings, cardPocket: 5 };
  rerender(
    <ArtPromptDialog
      {...props}
      prompt={{ ...prompt, picture, settings, text: 'Paint' }}
    />,
  );
  expect(screen.getByRole('button', { name: 'Download page picture' })).toBeVisible();
  expect(screen.getByText(/attach only the page picture/)).toBeVisible();
  expect(screen.getByText(/refuses because of copyright/)).toBeVisible();
  rerender(
    <ArtPromptDialog
      {...props}
      prompt={{
        ...prompt,
        picture,
        settings: { ...settings, extent: 'scenery' },
        text: 'Paint',
      }}
    />,
  );
  expect(screen.queryByText(/refuses because of copyright/)).toBeNull();
  const file = createImageFile();
  await userEvent.upload(screen.getByLabelText(/Add the finished picture/), file);
  expect(onAddImage).toHaveBeenCalledWith(file, picture);
  expect(onClose).toHaveBeenCalledOnce();
  await userEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(onClose).toHaveBeenCalledTimes(2);
});
