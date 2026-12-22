import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { createTextLayer } from '../testing/createTextLayer';
import { TextFields } from './TextFields';

const select = (name: string, option: string) =>
  userEvent.selectOptions(screen.getByRole('combobox', { name }), option);

describe('TextFields', () => {
  it('changes the text and its style', async () => {
    const onChange = vi.fn();
    renderWithDesign(<TextFields layer={createTextLayer()} onChange={onChange} />);
    fireEvent.change(screen.getByRole('textbox', { name: 'Text' }), {
      target: { value: 'Hi\nthere' },
    });
    await select('Font', 'Bricolage Grotesque');
    await select('Weight', 'Bold');
    await select('Alignment', 'Left');

    expect(onChange.mock.calls).toEqual([
      [{ content: 'Hi\nthere' }],
      [{ font: 'bricolage' }],
      [{ isBold: true }],
      [{ align: 'left' }],
    ]);
  });

  it('protects locked text', () => {
    const layer = createTextLayer({ isBold: true, isLocked: true });
    renderWithDesign(<TextFields layer={layer} onChange={vi.fn()} />);

    expect(screen.getByRole('textbox')).toBeDisabled();
    expect(screen.getByRole('combobox', { name: 'Weight' })).toHaveValue('bold');
    screen.getAllByRole('combobox').forEach((field) => expect(field).toBeDisabled());
  });
});
