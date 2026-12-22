import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { HistoryButtons } from './HistoryButtons';

it('offers only available steps', async () => {
  const redo = vi.fn();
  const undo = vi.fn();
  renderWithDesign(<HistoryButtons canRedo={false} canUndo redo={redo} undo={undo} />);
  await userEvent.click(screen.getByRole('button', { name: 'Undo' }));

  expect(undo).toHaveBeenCalledOnce();
  expect(screen.getByRole('button', { name: 'Redo' })).toBeDisabled();
});
