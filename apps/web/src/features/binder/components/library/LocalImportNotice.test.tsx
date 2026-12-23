import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { getAxeViolations } from '@bindercraft/shared/testing';
import { renderFeature } from '@features/common/testing/renderFeature';

import { binderRepository } from '../../data/binderRepository';
import { createLocalBinderRepository } from '../../data/createLocalBinderRepository';
import { LocalImportNotice } from './LocalImportNotice';

const saveLocalBinder = () =>
  createLocalBinderRepository(() => localStorage).save({ ...buildBinder(), revision: 0 });

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('LocalImportNotice', () => {
  it('disappears after copying', async () => {
    await saveLocalBinder();
    const { container } = renderFeature(<LocalImportNotice />);
    const action = await screen.findByRole('button', { name: 'Copy to my account' });
    expect(screen.getByText('1 binder is saved only in this browser')).toBeVisible();
    expect(await getAxeViolations(container)).toEqual([]);

    await userEvent.click(action);

    await waitFor(() => expect(container).toBeEmptyDOMElement());
  });

  it('offers another attempt after a failure', async () => {
    await saveLocalBinder();
    vi.spyOn(binderRepository, 'save').mockRejectedValue(new Error('Offline'));
    renderFeature(<LocalImportNotice />);
    await userEvent.click(await screen.findByRole('button'));

    expect(await screen.findByRole('alert')).toHaveTextContent('were not copied');
    expect(screen.getByRole('button')).toBeEnabled();
  });

  it('stays hidden without browser binders', () => {
    const { container } = renderFeature(<LocalImportNotice />);

    expect(container).toBeEmptyDOMElement();
  });
});
