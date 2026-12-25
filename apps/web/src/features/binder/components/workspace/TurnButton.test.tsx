import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { TurnButton } from './TurnButton';

it('stops at both covers', async () => {
  useWorkspaceStore.getState().open(buildBinder([{}]));
  renderFeature(
    <>
      <TurnButton direction="back" />
      <TurnButton direction="forward" isFloating />
    </>,
  );
  const previous = screen.getByRole('button', { name: 'Previous' });
  const next = screen.getByRole('button', { name: 'Next' });
  expect(previous).toBeDisabled();

  await userEvent.click(next);
  expect(useWorkspaceStore.getState().spreadIndex).toBe(1);
  expect(next).toBeDisabled();

  await userEvent.click(previous);
  expect(useWorkspaceStore.getState().spreadIndex).toBe(0);
});
