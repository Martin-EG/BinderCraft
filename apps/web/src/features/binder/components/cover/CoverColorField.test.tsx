import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { CoverColorField } from './CoverColorField';

it('names every color and emits the chosen one', async () => {
  const onChange = vi.fn();
  renderFeature(<CoverColorField onChange={onChange} value="cobalt" />);

  expect(screen.getAllByRole('radio')).toHaveLength(10);
  expect(screen.getByRole('radio', { name: 'Cobalt' })).toBeChecked();
  await userEvent.click(screen.getByRole('radio', { name: 'Gold' }));

  expect(onChange).toHaveBeenCalledExactlyOnceWith('gold');
});
