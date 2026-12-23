import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { testShared } from '../testing/sharedFixture';
import { SharedCardDetails } from './SharedCardDetails';
import { SharedSourceProvider } from './SharedSourceProvider';

const address = { faceId: 'leaf-0-front', position: { row: 1, column: 0 } };

beforeEach(() =>
  useWorkspaceStore.getState().open(testShared.binder, { isReadOnly: true }),
);

it('follows the selected card until it is closed', async () => {
  renderFeature(
    <SharedSourceProvider shared={testShared}>
      <SharedCardDetails />
    </SharedSourceProvider>,
  );
  expect(screen.queryByRole('dialog')).toBeNull();

  act(() => useWorkspaceStore.getState().activatePocket(address));
  expect(await screen.findByRole('dialog', { name: 'Snapshot' })).toBeVisible();
  expect(screen.getByText(/Leaf 1 · front.*3/)).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(useWorkspaceStore.getState().selection).toBeNull();
});
