import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type * as Domain from '@bindercraft/domain';
import { binderTemplates, getTemplate } from '@bindercraft/domain';
import { getAxeViolations } from '@bindercraft/shared/testing';
import { renderFeature } from '@features/common/testing/renderFeature';

import { binderRepository } from '../../data/binderRepository';
import { CreateBinderForm } from './CreateBinderForm';

const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

const submit = () =>
  userEvent.click(screen.getByRole('button', { name: 'Create binder' }));

vi.mock('@bindercraft/domain', async (importOriginal) => {
  const domain = await importOriginal<typeof Domain>();
  const measured = { ...domain.getTemplate('compact-4', 1), version: 2 };
  return { ...domain, binderTemplates: [...domain.binderTemplates, measured] };
});

beforeEach(() => {
  localStorage.clear();
  push.mockClear();
});
afterEach(() => vi.restoreAllMocks());

describe('CreateBinderForm', () => {
  it('creates the chosen binder and opens it', async () => {
    const { container } = renderFeature(<CreateBinderForm />);
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Binder name' }),
      'Starters',
    );
    await userEvent.click(screen.getByRole('radio', { name: /Compact 4/ }));
    await userEvent.click(screen.getByRole('radio', { name: 'Violet' }));
    expect(await getAxeViolations(container)).toEqual([]);
    await submit();

    await waitFor(() => expect(push).toHaveBeenCalledOnce());
    const [binder] = await binderRepository.list();
    expect(binder).toMatchObject({
      name: 'Starters',
      templateKey: 'compact-4',
      coverColor: 'violet',
    });
    expect(push).toHaveBeenCalledWith(`/binders/${binder?.id}`);
  });

  it('offers a layout once when it has a newer version', () => {
    renderFeature(<CreateBinderForm />);

    expect(binderTemplates).toContainEqual({
      ...getTemplate('compact-4', 1),
      version: 2,
    });
    expect(screen.getAllByRole('radio', { name: /Compact 4/ })).toHaveLength(1);
  });

  it('explains a missing name', async () => {
    renderFeature(<CreateBinderForm />);
    await submit();

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a name');
    expect(await binderRepository.list()).toEqual([]);
  });

  it('keeps the form after a failed save', async () => {
    vi.spyOn(binderRepository, 'save').mockRejectedValue(new Error('Quota exceeded'));
    renderFeature(<CreateBinderForm />);
    await userEvent.type(screen.getByRole('textbox'), 'Starters');
    await submit();

    expect(await screen.findByRole('alert')).toHaveTextContent('not saved');
    expect(screen.getByRole('textbox')).toHaveValue('Starters');
    expect(push).not.toHaveBeenCalled();
  });
});
