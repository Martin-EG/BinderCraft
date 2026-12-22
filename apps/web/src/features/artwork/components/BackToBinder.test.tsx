import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { BackToBinder } from './BackToBinder';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));

describe('BackToBinder', () => {
  it('is a normal link when saved', () => {
    renderWithDesign(<BackToBinder hasUnsavedChanges={false} href="/binders/1" />);

    expect(screen.getByRole('link', { name: 'Back to binder' })).toHaveAttribute(
      'href',
      '/binders/1',
    );
  });

  it('confirms before losing changes', async () => {
    renderWithDesign(<BackToBinder hasUnsavedChanges href="/binders/1" />);
    await click('Back to binder');
    await click('Cancel');
    expect(push).not.toHaveBeenCalled();

    await click('Back to binder');
    await click('Leave');
    expect(push).toHaveBeenCalledExactlyOnceWith('/binders/1');
  });
});
