import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithCards } from '@features/cards/testing/renderWithCards';

import { testFit } from '../../testing/pocketFit';
import { Pocket } from './Pocket';

const renderPocket = (overrides: Partial<ComponentProps<typeof Pocket>> = {}) => {
  const onActivate = vi.fn();
  renderWithCards(
    <Pocket
      card={null}
      isSelected={false}
      number={3}
      onActivate={onActivate}
      onDragEnd={vi.fn()}
      onDragStart={vi.fn()}
      fit={testFit}
      rect={{ left: 0, top: 0, width: 0.3, height: 0.3 }}
      {...overrides}
    />,
  );
  return { onActivate, pocket: screen.getByRole('button') };
};

describe('Pocket', () => {
  it('activates from the keyboard', async () => {
    const { onActivate, pocket } = renderPocket();
    expect(pocket).toHaveAccessibleName('Pocket 3, empty');

    await userEvent.tab();
    await userEvent.keyboard('{Enter}');

    expect(onActivate).toHaveBeenCalledOnce();
  });

  it('exposes content, selection and drag support', () => {
    const { pocket } = renderPocket({
      card: { id: 'sample-1', name: 'Mossfang' },
      isSelected: true,
    });

    expect(pocket).toHaveAccessibleName('Pocket 3, Mossfang');
    expect(pocket).toHaveAttribute('aria-pressed', 'true');
    expect(pocket).toHaveAttribute('draggable', 'true');
  });

  it('stays in place while several cards are chosen', () => {
    const { pocket } = renderPocket({
      canDrag: false,
      card: { id: 'sample-1', name: 'Mossfang' },
    });

    expect(pocket).toHaveAttribute('draggable', 'false');
  });

  it('shows artwork without making it draggable', () => {
    const { pocket } = renderPocket({ artwork: <img alt="" src="blob:art" /> });

    expect(pocket).toHaveAccessibleName('Pocket 3, artwork');
    expect(pocket).toHaveAttribute('draggable', 'false');
  });
});
