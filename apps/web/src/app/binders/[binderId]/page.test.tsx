import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { binderRepository } from '@features/binder/data/binderRepository';
import { renderFeature } from '@features/common/testing/renderFeature';
import { shareRepository } from '@features/share/data/shareRepository';

import BinderLayout from './layout';
import BinderPage from './page';

const renderPage = async (binderId: string) =>
  renderFeature(
    await BinderPage({ params: Promise.resolve({ binderId }) }),
    BinderLayout,
  );

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('BinderPage', () => {
  it('explains a missing binder without offering to share it', async () => {
    await renderPage('missing');

    expect(
      await screen.findByRole('heading', { name: 'Binder not found' }),
    ).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Share' })).toBeNull();
  });

  it('shares the open binder from its header', async () => {
    const getStatus = vi.spyOn(shareRepository, 'getStatus').mockResolvedValue('none');
    await binderRepository.save({ ...buildBinder(), revision: 0 });
    await renderPage('binder');
    await userEvent.click(await screen.findByRole('button', { name: 'Share' }));

    expect(screen.getByRole('dialog', { name: 'Share binder' })).toBeVisible();
    expect(getStatus).toHaveBeenCalledWith('binder');
  });
});
