import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { InvitationItem } from './InvitationItem';

const setup = () => {
  const user = userEvent.setup();
  const onRemove = vi.fn();
  renderWithDesign(
    <ul>
      <InvitationItem
        invitation={{ code: 'A1B2C3D4E5F6', maxUses: 10, useCount: 3 }}
        isPending={false}
        onRemove={onRemove}
      />
    </ul>,
  );
  return { onRemove, user };
};

describe('InvitationItem', () => {
  it('shows how often a code was used and copies it', async () => {
    const { user } = setup();
    expect(screen.getByText('3 of 10 uses')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Copy code A1B2-C3D4-E5F6' }));

    expect(await screen.findByText('Copied')).toBeVisible();
    expect(await navigator.clipboard.readText()).toBe('A1B2-C3D4-E5F6');
  });

  it('removes a code', async () => {
    const { onRemove, user } = setup();
    await user.click(screen.getByRole('button', { name: 'Delete code A1B2-C3D4-E5F6' }));

    expect(onRemove).toHaveBeenCalledOnce();
  });
});
