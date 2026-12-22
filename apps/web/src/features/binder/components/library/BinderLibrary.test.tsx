import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { getAxeViolations } from '@bindercraft/shared/testing';

import { binderRepository } from '../../data/binderRepository';
import { renderFeature } from '../../testing/renderFeature';
import { BinderLibrary } from './BinderLibrary';

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('BinderLibrary', () => {
  it('guides a new collector to create a binder', async () => {
    const { container } = renderFeature(<BinderLibrary />);

    expect(await screen.findByRole('link', { name: 'Create binder' })).toHaveAttribute(
      'href',
      '/binders/new',
    );
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('duplicates and deletes with confirmation', async () => {
    await binderRepository.save({ ...buildBinder(), revision: 0 });
    renderFeature(<BinderLibrary />);

    await userEvent.click(await screen.findByRole('button', { name: /Duplicate/ }));
    expect(await screen.findByText('Test binder copy')).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Delete: Test binder' }));
    expect(await binderRepository.list()).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));

    await waitFor(async () => expect(await binderRepository.list()).toHaveLength(1));
  });

  it('shows storage failures', async () => {
    vi.spyOn(Storage.prototype, 'key').mockImplementation(() => {
      throw new Error('Blocked');
    });
    localStorage.setItem('any', 'value');
    renderFeature(<BinderLibrary />);

    expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded');
  });

  it('reports a failed action', async () => {
    await binderRepository.save({ ...buildBinder(), revision: 0 });
    vi.spyOn(binderRepository, 'save').mockRejectedValue(new Error('Quota exceeded'));
    renderFeature(<BinderLibrary />);

    await userEvent.click(await screen.findByRole('button', { name: /Duplicate/ }));

    expect(await screen.findByRole('alert')).toHaveTextContent('not saved');
  });
});
