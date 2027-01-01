import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { getAxeViolations } from '@bindercraft/shared/testing';
import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { useBinderGestures } from '../hooks/useBinderGestures';
import { PixelRatioLimitContext } from '../hooks/usePixelRatioLimit';
import { BinderScene } from './BinderScene';
import { BinderViewer } from './BinderViewer';

vi.mock('@react-three/fiber', () => ({
  Canvas: ({
    'aria-label': label,
    children,
    dpr,
  }: {
    'aria-label': string;
    children: ReactNode;
    dpr: readonly number[];
  }) => (
    <div aria-label={label} data-dpr={dpr.join(' ')} role="img">
      {children}
    </div>
  ),
  invalidate: vi.fn(),
}));

vi.mock('./BinderScene', () => ({ BinderScene: vi.fn(() => null) }));
vi.mock('./SceneCamera', () => ({ SceneCamera: () => null }));

vi.mock('../hooks/useBinderGestures', async (importOriginal) => {
  const original = await importOriginal<{
    useBinderGestures: typeof useBinderGestures;
  }>();
  return { useBinderGestures: vi.fn(original.useBinderGestures) };
});

beforeEach(() => useWorkspaceStore.getState().open(buildBinder()));

describe('BinderViewer', () => {
  it('describes the scene and its accessible alternative', async () => {
    const { container } = renderWithCards(<BinderViewer onFailure={vi.fn()} />);

    expect(screen.getByRole('img')).toHaveAccessibleName(/3D view of Test binder.*flat/);
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('draws within the pixel ratio limit', () => {
    renderWithCards(
      <PixelRatioLimitContext value={1.5}>
        <BinderViewer onFailure={vi.fn()} />
      </PixelRatioLimitContext>,
    );

    expect(screen.getByRole('img')).toHaveAttribute('data-dpr', '1 1.5');
  });

  it('opens the binder again when the spread changes', async () => {
    renderWithCards(<BinderViewer onFailure={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Close binder' }));
    expect(screen.getByRole('button', { name: 'Open binder' })).toBeVisible();

    act(() => useWorkspaceStore.getState().goToSpread(1));
    expect(screen.getByRole('button', { name: 'Close binder' })).toBeVisible();
  });

  it('highlights every card of a selected group', () => {
    const positions = [
      { row: 0, column: 0 },
      { row: 1, column: 2 },
    ];
    renderWithCards(<BinderViewer onFailure={vi.fn()} />);
    expect(vi.mocked(BinderScene).mock.lastCall?.[0].highlights).toEqual([]);

    act(() =>
      useWorkspaceStore
        .getState()
        .select({ kind: 'group', faceId: 'leaf-0-front', positions }),
    );
    expect(vi.mocked(BinderScene).mock.lastCall?.[0].highlights).toEqual(
      positions.map((position) => ({ faceId: 'leaf-0-front', position })),
    );
  });

  it('shows the card that is being moved and explains how', () => {
    useWorkspaceStore.getState().open(buildBinder([{ front: [[0, 0, 'sample-1']] }]));
    vi.mocked(useBinderGestures).mockReturnValue({
      dropTarget: null,
      handlers: {
        onDragLeave: vi.fn(),
        onDragOver: vi.fn(),
        onDrop: vi.fn(),
        onPointerDown: vi.fn(),
      },
      isDraggingCard: true,
    });
    renderWithCards(<BinderViewer onFailure={vi.fn()} />);
    expect(screen.queryByText('Mossfang')).not.toBeInTheDocument();

    act(() =>
      useWorkspaceStore.getState().activatePocket({
        faceId: 'leaf-0-front',
        position: { row: 0, column: 0 },
      }),
    );
    expect(screen.getByText('Mossfang')).toBeInTheDocument();
    expect(screen.getByText(/Drag the selected card/)).toBeVisible();
  });
});
