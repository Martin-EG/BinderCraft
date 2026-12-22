import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { ImageControls } from './ImageControls';

const setup = (overrides: Partial<ComponentProps<typeof ImageControls>> = {}) => {
  const handlers = {
    onFramingChange: vi.fn(),
    onGapModeChange: vi.fn(),
    onSelectFile: vi.fn(),
  };
  renderWithDesign(
    <ImageControls
      error={null}
      framing={{ zoom: 100, horizontal: 50, vertical: 50 }}
      gapMode="compensated"
      hasImage
      {...handlers}
      {...overrides}
    />,
  );
  return handlers;
};

describe('ImageControls', () => {
  it('changes one framing value at a time', () => {
    const { onFramingChange } = setup();
    fireEvent.change(screen.getByRole('slider', { name: 'Zoom' }), {
      target: { value: '180' },
    });

    expect(onFramingChange).toHaveBeenCalledExactlyOnceWith({
      zoom: 180,
      horizontal: 50,
      vertical: 50,
    });
  });

  it('changes the gap mode', async () => {
    const { onGapModeChange } = setup();
    await userEvent.click(screen.getByRole('radio', { name: /Keep all artwork/ }));

    expect(onGapModeChange).toHaveBeenCalledExactlyOnceWith('continuous');
  });

  it('explains image errors and waits for an image', () => {
    setup({ error: 'size', hasImage: false });

    expect(screen.getByRole('alert')).toHaveTextContent('up to 30 MB');
    expect(screen.getByRole('slider', { name: 'Zoom' })).toBeDisabled();
  });
});
