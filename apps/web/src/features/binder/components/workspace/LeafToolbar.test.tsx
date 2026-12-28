import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder, testTemplate } from '@bindercraft/domain/testing';
import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { LeafToolbar } from './LeafToolbar';

const getLeafIds = () =>
  useWorkspaceStore.getState().session?.history.present.leaves.map(({ id }) => id);
const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));

beforeEach(() =>
  useWorkspaceStore.getState().open(buildBinder([{ back: [[0, 0, 'a']] }, {}])),
);

describe('LeafToolbar', () => {
  it('confirms before removing cards on the hidden face', async () => {
    renderFeature(<LeafToolbar artworkHref="/art" leafIndex={0} side="front" />);
    await click('Remove leaf: leaf 1');
    expect(getLeafIds()).toEqual(['leaf-0', 'leaf-1']);

    await click('Cancel');
    expect(getLeafIds()).toEqual(['leaf-0', 'leaf-1']);

    await click('Remove leaf: leaf 1');
    await click('Remove leaf');
    expect(getLeafIds()).toEqual(['leaf-1']);
  });

  it('removes an empty leaf directly', async () => {
    renderFeature(<LeafToolbar artworkHref="/art" leafIndex={1} side="front" />);
    await click('Remove leaf: leaf 2');

    expect(getLeafIds()).toEqual(['leaf-0']);
  });

  it('reorders within the binder', async () => {
    renderFeature(<LeafToolbar artworkHref="/art" leafIndex={0} side="front" />);
    expect(screen.getByRole('button', { name: 'Move earlier: leaf 1' })).toBeDisabled();
    await click('Move later: leaf 1');

    expect(getLeafIds()).toEqual(['leaf-1', 'leaf-0']);
  });

  it('duplicates a leaf until the binder is full', async () => {
    const leaves = Array.from({ length: testTemplate.maxLeaves - 1 }, () => ({}));
    useWorkspaceStore.getState().open(buildBinder(leaves));
    const onDuplicate = vi.fn();
    renderFeature(
      <LeafToolbar
        artworkHref="/art"
        leafIndex={0}
        onDuplicate={onDuplicate}
        side="front"
      />,
    );
    await click('Duplicate: leaf 1');

    expect(getLeafIds()).toHaveLength(testTemplate.maxLeaves);
    expect(getLeafIds()?.[2]).toBe('leaf-1');
    expect(onDuplicate).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Duplicate: leaf 1' })).toBeDisabled();
  });

  it('moves a leaf earlier', async () => {
    renderFeature(<LeafToolbar artworkHref="/art" leafIndex={1} side="front" />);
    expect(screen.getByRole('button', { name: 'Move later: leaf 2' })).toBeDisabled();
    await click('Move earlier: leaf 2');

    expect(getLeafIds()).toEqual(['leaf-1', 'leaf-0']);
  });
});
