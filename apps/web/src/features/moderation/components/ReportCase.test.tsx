import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { testQueue } from '../testing/testQueue';
import type { ReportedBinder } from '../types/moderation';
import { ReportCase } from './ReportCase';

const [reported] = testQueue.cases as [ReportedBinder];
const setup = (isPending = false, binder = reported) => {
  const onDecide = vi.fn();
  renderFeature(
    <ReportCase isPending={isPending} onDecide={onDecide} reported={binder} />,
  );
  return onDecide;
};

describe('ReportCase', () => {
  it('shows the reports and opens the binder in a new tab', () => {
    setup();

    expect(screen.getByText('It uses my work without permission')).toBeVisible();
    expect(screen.getByText('My painting')).toBeVisible();
    expect(screen.getByText('Owner: owner@example.com')).toBeVisible();
    const view = screen.getByRole('link', { name: /^View binder Favorites/ });
    expect(view).toHaveAttribute('href', '/share#token');
    expect(view).toHaveAttribute('target', '_blank');
  });

  it('blocks and dismisses', async () => {
    const onDecide = setup();
    await userEvent.click(
      screen.getByRole('button', { name: 'Block link of Favorites' }),
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Dismiss the reports of Favorites' }),
    );

    expect(onDecide.mock.calls).toEqual([['block'], ['dismiss']]);
  });

  it('waits for the previous decision and accepts an unknown owner', () => {
    setup(true, { ...reported, ownerEmail: null });

    for (const button of screen.getAllByRole('button')) expect(button).toBeDisabled();
    expect(screen.queryByText(/^Owner/)).not.toBeInTheDocument();
  });
});
