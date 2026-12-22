import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '../../testing';
import { Button } from './Button';

describe('Button', () => {
  it('activates with pointer and keyboard', async () => {
    const onClick = vi.fn();
    const { container } = renderWithDesign(<Button onClick={onClick}>Save</Button>);

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await userEvent.keyboard('{Enter}');

    expect(onClick).toHaveBeenCalledTimes(2);
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('does not submit forms by default', () => {
    renderWithDesign(<Button>Save</Button>);

    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });

  it.each([{ disabled: true }, { isLoading: true }])(
    'blocks clicks for %j',
    async (props) => {
      const onClick = vi.fn();
      renderWithDesign(
        <Button {...props} onClick={onClick}>
          Save
        </Button>,
      );

      await userEvent.click(screen.getByRole('button'));

      expect(onClick).not.toHaveBeenCalled();
    },
  );

  it('announces loading', () => {
    renderWithDesign(<Button isLoading>Save</Button>);

    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
  });
});
