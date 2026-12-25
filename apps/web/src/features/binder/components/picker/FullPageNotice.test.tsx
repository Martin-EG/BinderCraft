import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { mockScreenWidth } from '@bindercraft/shared/testing';
import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { FullPageNotice } from './FullPageNotice';

const fullFace = [
  [0, 0, 'a'],
  [0, 1, 'a'],
  [1, 0, 'a'],
  [1, 1, 'a'],
] as const;
const getStore = () => useWorkspaceStore.getState();

beforeEach(() => {
  localStorage.clear();
  mockScreenWidth(390);
  getStore().close();
});
afterEach(() => vi.restoreAllMocks());

describe('FullPageNotice', () => {
  it('appears on a full page and continues on the next one', async () => {
    getStore().open(buildBinder([{ front: fullFace }]));
    const { rerender } = renderFeature(<FullPageNotice />);
    expect(screen.queryByRole('status')).toBeNull();

    getStore().openPicker(null);
    rerender(<FullPageNotice />);
    expect(await screen.findByText('This page has no empty pockets.')).toBeVisible();
    await userEvent.click(
      screen.getByRole('button', { name: 'Continue on the next page' }),
    );

    expect(getStore()).toMatchObject({ isPickerOpen: true, side: 'left' });
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('offers no next page on the last one', () => {
    getStore().open(buildBinder([{ back: fullFace }]));
    getStore().goToPage(1);
    getStore().openPicker(null);
    renderFeature(<FullPageNotice />);

    expect(screen.getByRole('status')).toBeVisible();
    expect(screen.queryByRole('button')).toBeNull();
  });
});
