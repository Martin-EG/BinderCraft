import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { createImageFile } from '../testing/createImageFile';
import { ImageField } from './ImageField';

it('selects a file and explains a failure', async () => {
  const onSelect = vi.fn();
  renderWithDesign(<ImageField error="type" label="Photo" onSelect={onSelect} />);
  const file = createImageFile();
  await userEvent.upload(screen.getByLabelText('Photo'), file);

  expect(onSelect).toHaveBeenCalledExactlyOnceWith(file);
  expect(screen.getByRole('alert')).toHaveTextContent('JPEG, PNG or WebP');
});
