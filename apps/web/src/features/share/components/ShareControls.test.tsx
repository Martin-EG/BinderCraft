import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import type { ShareStatus } from '../types/share';
import { ShareControls } from './ShareControls';

const renderControls = (status: ShareStatus) => {
  const onChangeActive = vi.fn();
  const onCreate = vi.fn();
  renderFeature(
    <ShareControls
      isPending={false}
      onChangeActive={onChangeActive}
      onCreate={onCreate}
      status={status}
    />,
  );
  return { onChangeActive, onCreate };
};
const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));

describe('ShareControls', () => {
  it('starts with one choice', async () => {
    const { onCreate } = renderControls('none');
    await click('Create link');

    expect(onCreate).toHaveBeenCalledOnce();
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('turns off or replaces a working link', async () => {
    const { onChangeActive, onCreate } = renderControls('on');
    expect(screen.getByRole('status')).toHaveTextContent('The link is on.');
    await click('Turn off link');
    await click('Replace link');

    expect(onChangeActive).toHaveBeenCalledExactlyOnceWith(false);
    expect(onCreate).toHaveBeenCalledOnce();
  });

  it('explains a blocked link and offers no choices', () => {
    renderControls('blocked');

    expect(screen.getByRole('status')).toHaveTextContent('blocked after a report');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('turns a link on again', async () => {
    const { onChangeActive } = renderControls('off');
    expect(screen.getByRole('status')).toHaveTextContent('Nobody can open it');
    await click('Turn on link');

    expect(onChangeActive).toHaveBeenCalledExactlyOnceWith(true);
  });
});
