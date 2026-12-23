import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import type { ArtPromptSettings } from '../types/artPrompt';
import { ArtPromptFields } from './ArtPromptFields';

const settings: ArtPromptSettings = { cardPocket: 3, direction: 'faithful', scene: '' };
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
    await userEvent.type(screen.getByRole('textbox'), 'A');
    expect(onChange).toHaveBeenLastCalledWith({ scene: 'A' });
  });

  it('asks only for the scene without cards', () => {
    renderWithDesign(
      <ArtPromptFields
        cards={[]}
        onChange={vi.fn()}
        settings={{ ...settings, cardPocket: null }}
      />,
    );

    expect(screen.queryByRole('combobox')).toBeNull();
    expect(screen.queryByRole('radio')).toBeNull();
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
