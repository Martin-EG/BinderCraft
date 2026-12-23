import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { invitationRepository } from '../data/invitationRepository';
import { InvitationsScreen } from './InvitationsScreen';

afterEach(() => vi.restoreAllMocks());

describe('InvitationsScreen', () => {
  it('offers codes to people who can invite', async () => {
    vi.spyOn(invitationRepository, 'canInvite').mockResolvedValue(true);
    vi.spyOn(invitationRepository, 'list').mockResolvedValue([]);
    renderFeature(<InvitationsScreen />);

    expect(await screen.findByRole('button', { name: 'Create code' })).toBeVisible();
  });

  it('explains missing access', async () => {
    vi.spyOn(invitationRepository, 'canInvite').mockResolvedValue(false);
    renderFeature(<InvitationsScreen />);

    expect(await screen.findByText('Your account cannot invite people.')).toBeVisible();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('reports a failure', async () => {
    vi.spyOn(invitationRepository, 'canInvite').mockRejectedValue(new Error('Offline'));
    renderFeature(<InvitationsScreen />);

    expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded');
  });
});
