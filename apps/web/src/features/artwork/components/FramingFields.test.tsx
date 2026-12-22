import { fireEvent, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { FramingFields } from './FramingFields';

it.each([
  ['Zoom', 'zoom', 180],
  ['Horizontal position', 'horizontal', 20],
  ['Vertical position', 'vertical', 80],
])('changes only %s', (name, key, value) => {
  const onChange = vi.fn();
  const framing = { zoom: 100, horizontal: 50, vertical: 50 };
  renderWithDesign(
    <FramingFields disabled={false} framing={framing} onChange={onChange} />,
  );
  fireEvent.change(screen.getByRole('slider', { name }), {
    target: { value: String(value) },
  });

  expect(onChange).toHaveBeenCalledExactlyOnceWith({ ...framing, [key]: value });
});
