import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '@bindercraft/shared/testing';

import { testDesign } from '../testing/designFixture';
import { DesignSwitcher } from './DesignSwitcher';

const artworks = ['first', 'second'].map((id) => ({
  design: { ...testDesign, id },
  previewUrl: `https://files/${id}`,
}));

const setup = (overrides: Partial<ComponentProps<typeof DesignSwitcher>> = {}) => {
  const handlers = { onAdd: vi.fn(), onOpen: vi.fn() };
  const view = renderWithDesign(
    <DesignSwitcher
      artworks={artworks}
      canAdd
      currentId="first"
      shouldFocus={false}
      {...handlers}
      {...overrides}
    />,
  );
  return { ...view, ...handlers };
};

const getButton = (name: string) => screen.getByRole('button', { name });

describe('DesignSwitcher', () => {
  it('opens another artwork and marks the current one', async () => {
    const { container, onOpen } = setup();
    expect(getButton('Artwork 1')).toHaveAttribute('aria-current', 'true');
    await userEvent.click(getButton('Artwork 1'));
    await userEvent.click(getButton('Artwork 2'));

    expect(onOpen).toHaveBeenCalledExactlyOnceWith('second');
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('adds artwork while pockets are free', async () => {
    const { onAdd } = setup();
    await userEvent.click(getButton('Add artwork'));

    expect(onAdd).toHaveBeenCalledOnce();
  });

  it.each([{ canAdd: false }, { currentId: 'new' }])(
    'cannot add with %j',
    (overrides) => {
      setup(overrides);

      expect(getButton('Add artwork')).toBeDisabled();
    },
  );

  it('keeps keyboard focus after switching', () => {
    setup({ currentId: 'new', shouldFocus: true });

    expect(screen.getByRole('heading', { name: 'Artwork on this page' })).toHaveFocus();
    expect(screen.getByText(/You are adding new artwork/)).toBeVisible();
  });
});
