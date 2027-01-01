import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { testQueue } from '../testing/testQueue';
import { BlockedList } from './BlockedList';

describe('BlockedList', () => {
  it('unblocks a link', async () => {
    const onUnblock = vi.fn();
    renderFeature(
      <BlockedList blocked={testQueue.blocked} isPending={false} onUnblock={onUnblock} />,
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Unblock the link of Copies' }),
    );

    expect(onUnblock).toHaveBeenCalledExactlyOnceWith('blocked');
  });

  it('says when no link is blocked', () => {
    renderFeature(<BlockedList blocked={[]} isPending={false} onUnblock={vi.fn()} />);

    expect(screen.getByText('No link is blocked.')).toBeVisible();
  });
});
