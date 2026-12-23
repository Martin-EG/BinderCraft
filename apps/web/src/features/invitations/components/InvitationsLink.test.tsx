import { screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { invitationRepository } from '../data/invitationRepository';
import { InvitationsLink } from './InvitationsLink';

afterEach(() => vi.restoreAllMocks());

describe('InvitationsLink', () => {
  it('appears for people who can invite', async () => {
    vi.spyOn(invitationRepository, 'canInvite').mockResolvedValue(true);
    renderFeature(<InvitationsLink />);

    expect(await screen.findByRole('link', { name: 'Invite people' })).toHaveAttribute(
      'href',
      '/invitations',
    );
  });

  it('stays hidden for everyone else', async () => {
    const canInvite = vi
      .spyOn(invitationRepository, 'canInvite')
      .mockResolvedValue(false);
    renderFeature(<InvitationsLink />);
    await waitFor(() => expect(canInvite).toHaveBeenCalledOnce());

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
