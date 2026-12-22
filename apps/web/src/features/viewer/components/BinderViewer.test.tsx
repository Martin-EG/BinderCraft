import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { getAxeViolations } from '@bindercraft/shared/testing';
import { useWorkspaceStore } from '@features/binder/data/workspaceStore';
import { renderFeature } from '@features/binder/testing/renderFeature';

import { BinderViewer } from './BinderViewer';

vi.mock('@react-three/fiber', () => ({
  Canvas: ({ 'aria-label': label }: { 'aria-label': string; children: ReactNode }) => (
    <div aria-label={label} role="img" />
  ),
  invalidate: vi.fn(),
}));

beforeEach(() => useWorkspaceStore.getState().open(buildBinder()));

describe('BinderViewer', () => {
  it('describes the scene and its accessible alternative', async () => {
    const { container } = renderFeature(<BinderViewer onFailure={vi.fn()} />);

    expect(screen.getByRole('img')).toHaveAccessibleName(/3D view of Test binder.*flat/);
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('opens the binder again when the spread changes', async () => {
    renderFeature(<BinderViewer onFailure={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Close binder' }));
    expect(screen.getByRole('button', { name: 'Open binder' })).toBeVisible();

    act(() => useWorkspaceStore.getState().goToSpread(1));
    expect(screen.getByRole('button', { name: 'Close binder' })).toBeVisible();
  });
});
