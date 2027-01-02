import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { designRepository } from '@features/artwork/data/designRepository';
import { testDesign } from '@features/artwork/testing/designFixture';
import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { PageFaceCopyAction } from './PageFaceCopyAction';

const binder = buildBinder([{ front: [[1, 0, 'incoming']], back: [[0, 0, 'back']] }, {}]);
const getBinder = () => useWorkspaceStore.getState().session?.history.present;
const startCopy = async () => {
  renderFeature(<PageFaceCopyAction leafIndex={0} side="front" />);
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: /^Copy face/ }));
  return { dialog: within(screen.getByRole('dialog')), user };
};

beforeEach(() => {
  localStorage.clear();
  useWorkspaceStore.getState().open(binder);
});

describe('PageFaceCopyAction', () => {
  it('warns before replacing cards and allows canceling', async () => {
    const { dialog, user } = await startCopy();

    expect(dialog.getByRole('status')).toHaveTextContent('will be replaced');
    expect(getBinder()).toBe(binder);
    await user.click(dialog.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(getBinder()).toBe(binder);
  });

  it('warns only about content selected for replacement', async () => {
    await designRepository.save({ ...testDesign, revision: 0 });
    await designRepository.save({
      ...testDesign,
      faceId: 'leaf-1-back',
      id: 'target-art',
      revision: 0,
    });
    const { dialog, user } = await startCopy();
    await dialog.findByRole('option', { name: 'Artwork only' });
    await user.selectOptions(dialog.getByLabelText('Content to copy'), 'artwork');
    expect(dialog.queryByRole('status')).not.toBeInTheDocument();

    await user.selectOptions(dialog.getByLabelText('Destination face'), 'leaf-1-back');
    expect(dialog.getByRole('status')).toHaveTextContent('will be replaced');
    await user.selectOptions(dialog.getByLabelText('Content to copy'), 'cards');
    expect(dialog.queryByRole('status')).not.toBeInTheDocument();
  });

  it('lets the user choose an empty destination without a replacement warning', async () => {
    const { dialog, user } = await startCopy();

    await user.selectOptions(dialog.getByLabelText('Destination face'), 'leaf-1-back');
    expect(dialog.queryByRole('status')).not.toBeInTheDocument();
    await user.click(dialog.getByRole('button', { name: 'Copy face' }));
    expect(getBinder()?.leaves[1]?.back.placements[0]?.cardId).toBe('incoming');
    expect(getBinder()?.leaves[0]).toBe(binder.leaves[0]);
  });
});
