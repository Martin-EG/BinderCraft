import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { testShared, testToken } from '../testing/sharedFixture';
import { SharedBinderView } from './SharedBinderView';

it('shows pages, cards and artwork without editing tools', async () => {
  renderFeature(<SharedBinderView shared={testShared} token={testToken} />);

  expect(screen.getByRole('heading', { name: 'Test binder' })).toBeVisible();
  expect(await screen.findByRole('button', { name: 'Pocket 3, Snapshot' })).toBeVisible();
  expect(await screen.findByRole('img', { name: 'Pocket 1, artwork' })).toBeVisible();
  const buttonNames = screen
    .getAllByRole('button')
    .map((button) => button.getAttribute('aria-label'));
  expect(buttonNames).toEqual([
    'Previous',
    'Pocket 3, Snapshot',
    'Next',
    expect.stringContaining('Go to spread 1'),
    expect.stringContaining('Go to spread 2'),
    expect.stringContaining('Go to spread 3'),
    null,
  ]);
  expect(screen.getByRole('button', { name: 'Report binder' })).toBeVisible();
  const linkTargets = screen
    .getAllByRole('link')
    .map((link) => link.getAttribute('href'));
  expect(linkTargets).toEqual(['/privacy', '/terms', '/support']);

  await userEvent.click(screen.getByRole('button', { name: 'Pocket 3, Snapshot' }));
  const dialog = screen.getByRole('dialog', { name: 'Snapshot' });
  expect(within(dialog).getAllByRole('button')).toHaveLength(1);
  await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }));

  await userEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(screen.getByRole('group', { name: 'Leaf 2 · front' })).toBeVisible();
});
