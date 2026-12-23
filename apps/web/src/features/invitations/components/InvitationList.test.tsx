import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/binder/testing/renderFeature';

import { invitationRepository } from '../data/invitationRepository';
import { InvitationList } from './InvitationList';

const invitation = { code: 'A1B2C3D4E5F6', maxUses: 10, useCount: 0 };

afterEach(() => vi.restoreAllMocks());

describe('InvitationList', () => {
  it('creates and deletes a code', async () => {
    const list = vi.spyOn(invitationRepository, 'list').mockResolvedValue([]);
    vi.spyOn(invitationRepository, 'create').mockResolvedValue();
    vi.spyOn(invitationRepository, 'remove').mockResolvedValue();
    renderFeature(<InvitationList />);
    expect(await screen.findByText('No codes yet.')).toBeVisible();

    list.mockResolvedValue([invitation]);
    await userEvent.click(screen.getByRole('button', { name: 'Create code' }));
    expect(await screen.findByText('A1B2-C3D4-E5F6')).toBeVisible();

    list.mockResolvedValue([]);
    await userEvent.click(screen.getByRole('button', { name: /^Delete code/ }));
    expect(await screen.findByText('No codes yet.')).toBeVisible();
  });

  it('reports failures', async () => {
    vi.spyOn(invitationRepository, 'list').mockRejectedValue(new Error('Offline'));
    vi.spyOn(invitationRepository, 'create').mockRejectedValue(new Error('Offline'));
    renderFeature(<InvitationList />);
    expect(await screen.findByText(/could not be loaded/)).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Create code' }));
    expect(await screen.findByText(/was not saved/)).toBeVisible();
  });
});
