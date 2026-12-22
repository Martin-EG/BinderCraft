import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { getAxeViolations } from '@bindercraft/shared/testing';

import { useWorkspaceStore } from '../../data/workspaceStore';
import { renderFeature } from '../../testing/renderFeature';
import { CardPicker } from './CardPicker';

beforeEach(() => {
  localStorage.clear();
  useWorkspaceStore.getState().open(buildBinder());
});

describe('CardPicker', () => {
  it('filters and toggles a card', async () => {
    const { container } = renderFeature(<CardPicker />);
    await screen.findByRole('button', { name: /^Mossfang/ });
    expect(await getAxeViolations(container)).toEqual([]);

    await userEvent.type(screen.getByRole('searchbox'), 'tide');
    expect(screen.queryByRole('button', { name: /^Mossfang/ })).not.toBeInTheDocument();

    const card = screen.getByRole('button', { name: /^Tidewhisk/ });
    await userEvent.click(card);
    expect(card).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(card);
    expect(card).toHaveAttribute('aria-pressed', 'false');
  });

  it('adds a card that the search cannot find', async () => {
    renderFeature(<CardPicker />);
    await userEvent.type(screen.getByRole('searchbox'), 'Nova');
    expect(await screen.findByText('No cards match. Add it below.')).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Add a card' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Card name' }), 'Nova');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('button', { name: /^Nova/ })).toBeVisible();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('reports damaged card storage', async () => {
    localStorage.setItem('cloud:bindercraft:cards', '{}');
    renderFeature(<CardPicker />);

    expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded');
  });
});
