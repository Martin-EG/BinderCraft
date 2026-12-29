import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { getAxeViolations } from '@bindercraft/shared/testing';
import { designRepository } from '@features/artwork/data/designRepository';
import { testDesign } from '@features/artwork/testing/designFixture';
import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { SpreadThumbnails } from './SpreadThumbnails';

const binder = buildBinder([{ back: [[0, 0, 'sample-1']] }, {}]);

beforeEach(() => {
  localStorage.clear();
  useWorkspaceStore.getState().open(binder);
});

describe('SpreadThumbnails', () => {
  it('jumps to a spread and marks it as current', async () => {
    const { container } = renderWithCards(<SpreadThumbnails />);
    expect(screen.getAllByRole('button')).toHaveLength(3);
    expect(screen.getByRole('button', { current: true })).toHaveAccessibleName(
      'Go to spread 1: no cards',
    );
    expect(await getAxeViolations(container)).toEqual([]);

    await userEvent.click(screen.getByRole('button', { name: /spread 3/ }));
    expect(useWorkspaceStore.getState().spreadIndex).toBe(2);
    expect(screen.getByRole('button', { current: true })).toHaveAccessibleName(
      'Go to spread 3: no cards',
    );
  });

  it('describes cards and artwork', async () => {
    await designRepository.save({ ...testDesign, revision: 0 });
    renderWithCards(<SpreadThumbnails />);

    expect(screen.getByRole('button', { name: 'Go to spread 2: 1 card' })).toBeVisible();
    expect(
      await screen.findByRole('button', { name: 'Go to spread 1: no cards, artwork' }),
    ).toBeVisible();
  });
});
