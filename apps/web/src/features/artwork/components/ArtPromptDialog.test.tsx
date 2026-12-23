import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { ArtPromptDialog } from './ArtPromptDialog';

it('needs pockets before it offers a prompt', async () => {
  const onClose = vi.fn();
  const onSelectAll = vi.fn();
  const prompt = {
    change: vi.fn(),
    insertCount: 0,
    settings: { cardPocket: null, direction: 'faithful', extent: 'artwork', scene: '' },
    text: '',
  } as const;
  const props = { cards: [], onClose, onSelectAll };
  const { rerender } = renderWithDesign(<ArtPromptDialog {...props} prompt={prompt} />);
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
  await userEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(onClose).toHaveBeenCalledOnce();
});
