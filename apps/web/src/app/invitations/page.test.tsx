import { screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';
import { invitationRepository } from '@features/invitations/data/invitationRepository';

import InvitationsPage from './page';

it('renders the invitations', async () => {
  vi.spyOn(invitationRepository, 'canInvite').mockResolvedValue(false);
  renderFeature(<InvitationsPage />);

  expect(screen.getByRole('heading', { name: 'Invite people' })).toBeVisible();
  expect(await screen.findByText(/cannot invite/)).toBeVisible();
});
