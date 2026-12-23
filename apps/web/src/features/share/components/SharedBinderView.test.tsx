import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

import { renderFeature } from '@features/binder/testing/renderFeature';

import { testShared } from '../testing/sharedFixture';
import { SharedBinderView } from './SharedBinderView';

it('shows pages, cards and artwork without editing tools', async () => {
  renderFeature(<SharedBinderView shared={testShared} />);

  expect(screen.getByRole('heading', { name: 'Test binder' })).toBeVisible();
  expect(await screen.findByRole('img', { name: 'Pocket 3, Snapshot' })).toBeVisible();
  expect(await screen.findByRole('img', { name: 'Pocket 1, artwork' })).toBeVisible();
  expect(screen.getAllByRole('button').map(({ textContent }) => textContent)).toEqual([
    'Previous',
    'Next',
    '1',
    '2',
    '3',
  ]);
  expect(screen.queryByRole('link')).toBeNull();

  await userEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(screen.getByRole('group', { name: 'Leaf 2 · front' })).toBeVisible();
});
