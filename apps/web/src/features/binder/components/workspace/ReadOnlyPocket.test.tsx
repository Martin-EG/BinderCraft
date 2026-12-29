import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithCards } from '@features/cards/testing/renderWithCards';

import { testFit } from '../../testing/pocketFit';
import { ReadOnlyPocket } from './ReadOnlyPocket';

const rect = { left: 0, top: 0, width: 0.3, height: 0.3 };

describe('ReadOnlyPocket', () => {
  it('opens the details of a card', async () => {
    const onOpen = vi.fn();
    renderWithCards(
      <ReadOnlyPocket
        card={{ id: 'sample-1', name: 'Mossfang' }}
        isLoading={false}
        number={3}
        onOpen={onOpen}
        fit={testFit}
        rect={rect}
      />,
    );

    const pocket = screen.getByRole('button', { name: 'Pocket 3, Mossfang' });
    expect(pocket).toHaveAttribute('aria-haspopup', 'dialog');
    await userEvent.click(pocket);
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it('describes artwork without offering an action', () => {
    renderWithCards(
      <ReadOnlyPocket
        artwork={<p>Art</p>}
        card={null}
        isLoading={false}
        number={1}
        onOpen={vi.fn()}
        fit={testFit}
        rect={rect}
      />,
    );

    expect(screen.getByRole('img', { name: 'Pocket 1, artwork' })).toBeVisible();
    expect(screen.queryByRole('button')).toBeNull();
  });
});
