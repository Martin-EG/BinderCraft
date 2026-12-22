import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '../../testing';
import { TextAreaField } from './TextAreaField';

it('labels the text area and accepts several lines', async () => {
  const onChange = vi.fn();
  const { container } = renderWithDesign(
    <TextAreaField label="Text" onChange={onChange} />,
  );
  const field = screen.getByRole('textbox', { name: 'Text' });
  await userEvent.type(field, 'a{Enter}b');

  expect(field).toHaveValue('a\nb');
  expect(onChange).toHaveBeenCalledTimes(3);
  expect(await getAxeViolations(container)).toEqual([]);
});
