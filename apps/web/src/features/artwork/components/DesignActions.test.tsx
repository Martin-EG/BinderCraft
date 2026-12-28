import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '@bindercraft/shared/testing';

import { DesignActions } from './DesignActions';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

const setup = (
  overrides: Partial<ComponentProps<typeof DesignActions>['saving']> = {},
) => {
  const saving = {
    canSave: false,
    hasConflict: false,
    hasRemoveError: false,
    isChanged: false,
    isRemoving: false,
    isSaved: true,
    isSaving: false,
    remove: vi.fn(async () => undefined),
    save: vi.fn(),
    saveError: null,
    ...overrides,
  };
  const view = renderWithDesign(
    <DesignActions binderHref="/binders/1" saving={saving} />,
  );
  return { ...view, saving };
};

const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));

beforeEach(() => push.mockClear());

describe('DesignActions', () => {
  it('saves pending changes', async () => {
    const { container, saving } = setup({ canSave: true, isChanged: true });
    expect(screen.getByRole('status')).toHaveTextContent('Not saved yet');
    await click('Save design');

    expect(saving.save).toHaveBeenCalledOnce();
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('has nothing to do when saved', () => {
    setup();

    expect(screen.getByRole('status')).toHaveTextContent('Saved');
    expect(screen.getByRole('button', { name: 'Save design' })).toBeDisabled();
  });

  it.each([
    [{ hasConflict: true, saveError: new Error('Conflict') }, 'another tab'],
    [{ saveError: new Error('Offline') }, 'was not saved'],
    [{ saveError: Object.assign(new Error(), { code: 'PT413' }) }, 'account is full'],
    [{ hasRemoveError: true }, 'was not removed'],
  ])('explains %j', (overrides, text) => {
    setup(overrides);

    expect(screen.getByRole('alert')).toHaveTextContent(text);
  });

  it('confirms removal and returns to the binder', async () => {
    const { saving } = setup();
    await click('Remove design');
    await click('Cancel');
    expect(saving.remove).not.toHaveBeenCalled();

    await click('Remove design');
    await click('Delete');
    await waitFor(() => expect(push).toHaveBeenCalledExactlyOnceWith('/binders/1'));
  });

  it('stays after a failed removal', async () => {
    const remove = vi.fn(async () => Promise.reject(new Error('Offline')));
    setup({ remove });
    await click('Remove design');
    await click('Delete');

    await waitFor(() => expect(remove).toHaveBeenCalledOnce());
    expect(push).not.toHaveBeenCalled();
  });

  it('explains what a new design needs', () => {
    setup({ isSaved: false });

    expect(screen.getByRole('status')).toHaveTextContent('Add a layer');
    expect(screen.queryByRole('button', { name: 'Remove design' })).toBeNull();
  });
});
