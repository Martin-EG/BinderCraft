import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { SpreadPages } from './SpreadPages';

vi.mock('@features/viewer/components/LazyBinderViewer', () => ({
  LazyBinderViewer: () => <p>3D scene</p>,
}));

beforeEach(() => useWorkspaceStore.getState().open(buildBinder()));

describe('SpreadPages', () => {
  it('shows one representation at a time', () => {
    const { unmount } = renderFeature(<SpreadPages onFailure={vi.fn()} view="flat" />);
    expect(screen.getByRole('group', { name: 'Leaf 1 · front' })).toBeVisible();
    unmount();

    renderFeature(<SpreadPages onFailure={vi.fn()} view="spatial" />);
    expect(screen.getByText('3D scene')).toBeVisible();
    expect(screen.queryByRole('group')).toBeNull();
  });
});
