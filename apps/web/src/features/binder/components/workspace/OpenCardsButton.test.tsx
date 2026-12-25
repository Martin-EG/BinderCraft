import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { OpenCardsButton } from './OpenCardsButton';

it('opens the cards without a chosen pocket', async () => {
  useWorkspaceStore.getState().open(buildBinder());
  renderFeature(<OpenCardsButton />);
  await userEvent.click(screen.getByRole('button', { name: 'Cards' }));

  expect(useWorkspaceStore.getState()).toMatchObject({
    isPickerOpen: true,
    pickerAddress: null,
  });
});
