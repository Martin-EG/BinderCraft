import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '../../testing';
import { FileField } from './FileField';

const file = new File(['content'], 'art.png', { type: 'image/png' });

const setup = (overrides: Partial<ComponentProps<typeof FileField>> = {}) => {
  const onSelect = vi.fn();
  const view = renderWithDesign(
    <FileField
      accept="image/png"
      browseLabel="Browse"
      dropLabel="Drag an image here"
      hint="PNG only"
      label="Image"
      onSelect={onSelect}
      separatorLabel="or"
      {...overrides}
    />,
  );
  return { ...view, input: screen.getByLabelText('Image'), onSelect };
};

describe('FileField', () => {
  it('emits the chosen file and shows its name', async () => {
    const { container, input, onSelect } = setup();
    expect(input).toHaveAccessibleDescription('PNG only');
    expect(screen.getByText('Drag an image here')).toBeVisible();

    await userEvent.upload(input, file);

    expect(onSelect).toHaveBeenCalledExactlyOnceWith(file);
    expect(screen.getByText('art.png')).toBeVisible();
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('keeps the current file when choosing is canceled', () => {
    const { input, onSelect } = setup();
    fireEvent.change(input, { target: { files: [] } });

    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByText('Drag an image here')).toBeVisible();
  });

  it.each(['dragLeave', 'drop'] as const)('highlights until %s', (end) => {
    const { input } = setup();
    const zone = input.parentElement;
    const idleClass = zone?.className;
    fireEvent.dragEnter(input);
    expect(zone?.className).not.toBe(idleClass);

    fireEvent[end](input);
    expect(zone?.className).toBe(idleClass);
  });

  it('associates an error with the input', () => {
    const { input } = setup({ error: 'File is damaged' });

    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('PNG only File is damaged');
  });

  it('keeps asking for files when several can be added', async () => {
    const { input, onSelect } = setup({ isRepeatable: true });
    await userEvent.upload(input, file);
    await userEvent.upload(input, file);

    expect(onSelect).toHaveBeenCalledTimes(2);
    expect(screen.getByText('Drag an image here')).toBeVisible();
  });
});
