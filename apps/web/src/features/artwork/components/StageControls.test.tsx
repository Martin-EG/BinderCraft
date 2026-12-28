import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '@bindercraft/shared/testing';

import { StageControls } from './StageControls';

const setup = (props: Partial<ComponentProps<typeof StageControls>> = {}) => {
  const actions = { onFit: vi.fn(), onPan: vi.fn(), onReset: vi.fn(), onStep: vi.fn() };
  const view = renderWithDesign(
    <StageControls canFit zoom={200} {...actions} {...props} />,
  );
  return { ...actions, ...view };
};
const getButton = (name: string) => screen.getByRole('button', { name });

describe('StageControls', () => {
  it('zooms, fits and moves the page', async () => {
    const { container, onFit, onPan, onReset, onStep } = setup();
    for (const name of [
      'Zoom in',
      'Zoom out',
      'Fit artwork',
      'Whole page',
      'Move left',
      'Move down',
    ]) {
      await userEvent.click(getButton(name));
    }

    expect(onStep.mock.calls).toEqual([[1], [-1]]);
    expect(onPan.mock.calls).toEqual([
      [-1, 0],
      [0, 1],
    ]);
    expect(onFit).toHaveBeenCalledOnce();
    expect(onReset).toHaveBeenCalledOnce();
    expect(screen.getByRole('status')).toHaveTextContent('200%');
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('offers only what is possible on the whole page', () => {
    setup({ canFit: false, zoom: 100 });

    ['Zoom out', 'Fit artwork', 'Whole page'].forEach((name) =>
      expect(getButton(name)).toBeDisabled(),
    );
    expect(screen.queryByRole('button', { name: 'Move left' })).toBeNull();
  });

  it('stops at the largest zoom', () => {
    setup({ zoom: 400 });

    expect(getButton('Zoom in')).toBeDisabled();
  });
});
