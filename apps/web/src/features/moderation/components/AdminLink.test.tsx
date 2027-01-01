import { screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { moderationRepository } from '../data/moderationRepository';
import { AdminLink } from './AdminLink';

afterEach(() => vi.restoreAllMocks());

describe('AdminLink', () => {
  it('appears for administrators', async () => {
    vi.spyOn(moderationRepository, 'isAdmin').mockResolvedValue(true);
    renderFeature(<AdminLink />);

    expect(await screen.findByRole('link', { name: 'Reports' })).toHaveAttribute(
      'href',
      '/admin/reports',
    );
  });

  it('stays hidden for everyone else', async () => {
    const isAdmin = vi.spyOn(moderationRepository, 'isAdmin').mockResolvedValue(false);
    renderFeature(<AdminLink />);
    await waitFor(() => expect(isAdmin).toHaveBeenCalledOnce());

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
