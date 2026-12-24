import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import type { ArtPromptSettings } from '../types/artPrompt';
import { ArtPromptFields } from './ArtPromptFields';

const settings: ArtPromptSettings = {
  cardPocket: 3,
  direction: 'faithful',
  extent: 'artwork',
  scene: '',
};
const cards = [
  { name: 'Mossfang', pocket: 3 },
  { name: 'Glintowl', pocket: 4 },
];

describe('ArtPromptFields', () => {
  it('reports every choice', async () => {
    const onChange = vi.fn();
    renderWithDesign(
      <ArtPromptFields cards={cards} onChange={onChange} settings={settings} />,
    );
    const select = screen.getByRole('combobox', { name: 'Card to extend' });
    await userEvent.selectOptions(select, 'Pocket 4, Glintowl');
    expect(onChange).toHaveBeenLastCalledWith({ cardPocket: 4 });
    await userEvent.selectOptions(select, 'No card');
    expect(onChange).toHaveBeenLastCalledWith({ cardPocket: null });
    await userEvent.click(screen.getByRole('radio', { name: /Creative/ }));
    expect(onChange).toHaveBeenLastCalledWith({ direction: 'creative' });
    await userEvent.click(screen.getByRole('radio', { name: /Only the scenery/ }));
    expect(onChange).toHaveBeenLastCalledWith({ extent: 'scenery' });
    await userEvent.click(screen.getByRole('radio', { name: /Card as reference/ }));
    expect(onChange).toHaveBeenLastCalledWith({ extent: 'reference' });
    await userEvent.type(screen.getByRole('textbox'), 'A');
    expect(onChange).toHaveBeenLastCalledWith({ scene: 'A' });
  });

  it('asks for a description instead of a style for original scenery', async () => {
    const onChange = vi.fn();
    const { rerender } = renderWithDesign(
      <ArtPromptFields cards={cards} onChange={onChange} settings={settings} />,
    );
    await userEvent.click(screen.getByRole('radio', { name: /Original scenery/ }));
    expect(onChange).toHaveBeenLastCalledWith({ extent: 'original' });

    rerender(
      <ArtPromptFields
        cards={cards}
        onChange={onChange}
        settings={{ ...settings, extent: 'original' }}
      />,
    );
    expect(screen.queryByRole('radio', { name: /Creative/ })).toBeNull();
    expect(screen.getByText(/Do not attach the card/)).toBeVisible();
  });

  it('explains what is needed without cards', () => {
    renderWithDesign(
      <ArtPromptFields
        cards={[]}
        onChange={vi.fn()}
        settings={{ ...settings, cardPocket: null }}
      />,
    );

    expect(screen.queryByRole('combobox')).toBeNull();
    expect(screen.queryByRole('radio')).toBeNull();
    expect(screen.getByText(/Place a card on this page/)).toBeVisible();
    expect(screen.getByRole('textbox')).toBeVisible();
  });

  it('shows no card when it is not chosen', () => {
    renderWithDesign(
      <ArtPromptFields
        cards={cards}
        onChange={vi.fn()}
        settings={{ ...settings, cardPocket: null }}
      />,
    );

    expect(screen.getByRole('combobox')).toHaveDisplayValue('No card');
  });
});
