import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { designRepository } from '@features/artwork/data/designRepository';
import { testDesign } from '@features/artwork/testing/designFixture';
import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { PageFaceView } from './PageFaceView';

const binder = buildBinder([{ front: [[0, 1, 'sample-1']] }]);
const face = binder.leaves[0]?.front ?? null;

const renderFace = () => {
  if (!face) throw new Error('Expected a face');
  return renderWithCards(<PageFaceView face={face} leafNumber={1} />);
};

beforeEach(() => {
  localStorage.clear();
  useWorkspaceStore.getState().open(binder);
});

describe('PageFaceView', () => {
  it('numbers every pocket from left to right', async () => {
    renderFace();
    await screen.findByRole('button', { name: 'Pocket 2, Mossfang' });

    expect(
      screen.getAllByRole('button').map((pocket) => pocket.getAttribute('aria-label')),
    ).toEqual([
      'Pocket 1, empty',
      'Pocket 2, Mossfang',
      'Pocket 3, empty',
      'Pocket 4, empty',
    ]);
  });

  it('selects a card of a read-only binder without editing', async () => {
    useWorkspaceStore.getState().open(binder, { isReadOnly: true });
    renderFace();
    await userEvent.click(await screen.findByRole('button', { name: /Mossfang/ }));

    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(useWorkspaceStore.getState().selection).toMatchObject({
      address: { position: { row: 0, column: 1 } },
    });
  });

  it('moves a card with drag and drop', async () => {
    renderFace();
    const source = await screen.findByRole('button', { name: 'Pocket 2, Mossfang' });
    const dataTransfer = { setData: () => undefined };

    fireEvent.dragStart(source, { dataTransfer });
    fireEvent.drop(screen.getByRole('button', { name: 'Pocket 3, empty' }), {
      dataTransfer,
    });
    fireEvent.dragEnd(source, { dataTransfer });

    const { selection, session } = useWorkspaceStore.getState();
    expect(session?.history.present.leaves[0]?.front.placements[0]?.position).toEqual({
      row: 1,
      column: 0,
    });
    expect(selection).toBeNull();
  });

  it('shows saved artwork beneath cards', async () => {
    await designRepository.save({ ...testDesign, revision: 0 });
    renderFace();
    const page = screen.getByRole('group');
    expect(page).toHaveAttribute('aria-busy', 'true');
    expect(page.querySelectorAll('[data-skeleton]')).toHaveLength(3);

    expect(
      await screen.findByRole('button', { name: 'Pocket 1, artwork' }),
    ).toBeVisible();
    expect(page).toHaveAttribute('aria-busy', 'false');
    expect(screen.getByRole('button', { name: 'Pocket 3, empty' })).toHaveTextContent(
      '3',
    );
    expect(
      await screen.findByRole('button', { name: 'Pocket 2, Mossfang' }),
    ).toBeVisible();
  });
});
