import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { getAxeViolations } from '@bindercraft/shared/testing';
import { renderWithCards } from '@features/cards/testing/renderWithCards';

import { CoverDialog } from './CoverDialog';

const setup = (coverCardId: string | null = null) => {
  const onCancel = vi.fn();
  const onSave = vi.fn();
  const binder = { ...buildBinder([{ front: [[0, 0, 'sample-1']] }]), coverCardId };
  const view = renderWithCards(
    <CoverDialog binder={binder} onCancel={onCancel} onSave={onSave} />,
  );
  return { ...view, onCancel, onSave };
};
const choose = (name: string | RegExp) =>
  userEvent.click(screen.getByRole('radio', { name }));

describe('CoverDialog', () => {
  it('previews and saves the chosen cover', async () => {
    const { container, onSave } = setup();
    expect(screen.getByText(/Test/)).toBeVisible();

    await choose('Teal');
    await choose('Hide');
    await choose(/^Mossfang/);
    expect(screen.queryByText(/Test/)).toBeNull();
    expect(await getAxeViolations(container)).toEqual([]);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSave).toHaveBeenCalledExactlyOnceWith({
      coverCardId: 'sample-1',
      coverColor: 'teal',
      hasCoverTitle: false,
    });
  });

  it('forgets a featured card that left the binder', async () => {
    const { onSave } = setup('removed');
    expect(screen.getByRole('radio', { name: 'No card' })).toBeChecked();
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSave.mock.lastCall?.[0]).toMatchObject({ coverCardId: null });
  });

  it('cancels without saving', async () => {
    const { onCancel, onSave } = setup();
    await choose('Teal');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onCancel).toHaveBeenCalledOnce();
    expect(onSave).not.toHaveBeenCalled();
  });
});
