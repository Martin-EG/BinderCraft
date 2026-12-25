import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { buildBinder, testTemplate } from '@bindercraft/domain/testing';
import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { AddLeafButton } from './AddLeafButton';

it('adds leaves up to capacity and shows the front of the new one', async () => {
  const leaves = Array.from({ length: testTemplate.maxLeaves - 1 }, () => ({}));
  const onAdd = vi.fn();
  useWorkspaceStore.getState().open(buildBinder(leaves));
  renderFeature(<AddLeafButton onAdd={onAdd} />);
  await userEvent.click(screen.getByRole('button', { name: 'Add leaf' }));

  expect(onAdd).toHaveBeenCalledOnce();
  expect(useWorkspaceStore.getState()).toMatchObject({
    side: 'right',
    spreadIndex: leaves.length,
  });
  expect(screen.getByRole('button', { name: 'Add leaf' })).toBeDisabled();
  expect(screen.getByText('This layout is at full capacity.')).toBeVisible();
});
