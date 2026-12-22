import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { GapField } from './GapField';

it('changes how artwork crosses the space between pockets', async () => {
  const onChange = vi.fn();
  renderWithDesign(<GapField onChange={onChange} value="compensated" />);
  expect(screen.getByRole('radio', { name: /Hide behind seams/ })).toBeChecked();
  await userEvent.click(screen.getByRole('radio', { name: /Keep all artwork/ }));

  expect(onChange).toHaveBeenCalledExactlyOnceWith('continuous');
});
