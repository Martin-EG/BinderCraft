import { screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { fetchSharedBinder } from '../data/fetchSharedBinder';
import { TooManyRequestsError } from '../data/TooManyRequestsError';
import { testShared, testToken } from '../testing/sharedFixture';
import { SharedBinderScreen } from './SharedBinderScreen';

vi.mock('../data/fetchSharedBinder', () => ({ fetchSharedBinder: vi.fn() }));

beforeEach(() => window.history.replaceState(null, '', `/share#${testToken}`));
afterEach(() => window.history.replaceState(null, '', '/'));

describe('SharedBinderScreen', () => {
  it('opens a shared binder', async () => {
    vi.mocked(fetchSharedBinder).mockResolvedValue(testShared);
    renderFeature(<SharedBinderScreen />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    expect(await screen.findByRole('heading', { name: 'Test binder' })).toBeVisible();
    expect(fetchSharedBinder).toHaveBeenCalledWith(testToken);
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute(
      'href',
      '/privacy',
    );
  });

  it('explains links that are off', async () => {
    vi.mocked(fetchSharedBinder).mockResolvedValue(null);
    const { container } = renderFeature(<SharedBinderScreen />);

    expect(await screen.findByText(/owner may have turned it off/)).toBeVisible();
    expect(
      screen.getByRole('heading', { level: 1, name: 'This link does not work' }),
    ).toBeVisible();
    expect(container).toHaveTextContent('???');
    expect(screen.getByRole('link', { name: 'Privacy' })).toBeVisible();
  });

  it('asks to wait after too many requests', async () => {
    vi.mocked(fetchSharedBinder).mockRejectedValue(new TooManyRequestsError());
    renderFeature(<SharedBinderScreen />);

    expect(await screen.findByText(/Wait a minute and reload/)).toBeVisible();
    expect(screen.getByRole('link', { name: 'Privacy' })).toBeVisible();
  });

  it('separates connection problems', async () => {
    vi.mocked(fetchSharedBinder).mockRejectedValue(new Error('Offline'));
    renderFeature(<SharedBinderScreen />);

    expect(await screen.findByText(/Check your connection/)).toBeVisible();
  });
});
