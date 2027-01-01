import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { moderationRepository } from '../data/moderationRepository';
import { testQueue } from '../testing/testQueue';
import { ModerationQueueView } from './ModerationQueueView';

afterEach(() => vi.restoreAllMocks());

describe('ModerationQueueView', () => {
  it('sends each decision', async () => {
    vi.spyOn(moderationRepository, 'readQueue').mockResolvedValue(testQueue);
    const decide = vi.spyOn(moderationRepository, 'decide').mockResolvedValue();
    renderFeature(<ModerationQueueView />);
    await userEvent.click(
      await screen.findByRole('button', { name: 'Block link of Favorites' }),
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Unblock the link of Copies' }),
    );

    expect(await screen.findByText('Decision saved.')).toHaveRole('status');
    expect(screen.getByRole('heading', { name: 'Open reports' })).toHaveFocus();
    expect(decide.mock.calls).toEqual([
      [{ binderId: 'reported', decision: 'block' }],
      [{ binderId: 'blocked', decision: 'unblock' }],
    ]);
  });

  it('says when nothing is open and when a decision is not saved', async () => {
    vi.spyOn(moderationRepository, 'readQueue').mockResolvedValue({
      ...testQueue,
      cases: [],
    });
    vi.spyOn(moderationRepository, 'decide').mockRejectedValue(new Error('Offline'));
    renderFeature(<ModerationQueueView />);
    expect(await screen.findByText('There are no open reports.')).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: /^Unblock/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent('was not saved');
  });

  it('reports a queue that cannot be read', async () => {
    vi.spyOn(moderationRepository, 'readQueue').mockRejectedValue(new Error('Offline'));
    renderFeature(<ModerationQueueView />);

    expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded');
  });
});
