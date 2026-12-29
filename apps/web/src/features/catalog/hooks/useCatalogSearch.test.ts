import { act, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { catalogProvider } from '../data/catalogProvider';
import type { CatalogFilters } from '../types/catalog';
import { useCatalogSearch } from './useCatalogSearch';

const setup = (filters: Partial<CatalogFilters>) =>
  renderFeatureHook(() =>
    useCatalogSearch({ language: 'en', query: '', setId: '', ...filters }),
  );

afterEach(() => vi.restoreAllMocks());

describe('useCatalogSearch', () => {
  it('finds a printing by name and number', async () => {
    const { result } = setup({ query: 'sparkit 4/102' });

    await waitFor(() =>
      expect(result.current.printings).toMatchObject([{ setName: 'Old set' }]),
    );
    expect(result.current).toMatchObject({ hasError: false, isSearching: false });
  });

  it('browses a set without a name', async () => {
    const { result } = setup({ setId: 'new' });

    await waitFor(() => expect(result.current.printings).toHaveLength(2));
  });

  it('finds printings by number alone', async () => {
    const { result } = setup({ query: '4/102' });
    await waitFor(() =>
      expect(result.current.printings).toMatchObject([{ name: 'Sparkit' }]),
    );

    const spelled = setup({ query: '4' });
    await waitFor(() => expect(spelled.result.current.printings).toHaveLength(2));
  });

  it('finds printings by card and set name', async () => {
    const list = vi.spyOn(catalogProvider, 'listCards');
    const { result } = setup({ query: 'old sparkit' });

    await waitFor(() =>
      expect(result.current.printings).toMatchObject([
        { name: 'Sparkit', setName: 'Old set' },
      ]),
    );
    expect(list).toHaveBeenCalledExactlyOnceWith('en', {
      name: 'sparkit',
      number: null,
      setId: '',
    });
  });

  it('waits for a useful name', async () => {
    const list = vi.spyOn(catalogProvider, 'listCards');
    const { result } = setup({ query: 's 4' });
    await waitFor(() => expect(result.current.sets).toHaveLength(2));

    expect(result.current.canSearch).toBe(false);
    expect(list).not.toHaveBeenCalled();
    expect(setup({ language: 'ja', query: '火' }).result.current.canSearch).toBe(true);
  });

  it('recovers the English images after a brief failure', async () => {
    const card = { id: 'old-4', imageUrl: null, name: 'Chispa', number: '4' };
    vi.spyOn(catalogProvider, 'listCards').mockResolvedValue([{ ...card, setId: 'old' }]);
    const load = vi
      .spyOn(catalogProvider, 'getEnglishImages')
      .mockRejectedValueOnce(new Error('Offline'));
    const filters = { language: 'es', query: 'chispa', setId: '' } as const;
    const { result } = renderFeatureHook(() => {
      const [setId, setSetId] = useState('');
      return { ...useCatalogSearch({ ...filters, setId }), setSetId };
    });
    await waitFor(() => expect(load).toHaveBeenCalledOnce());
    expect(result.current.printings).toMatchObject([{ catalog: { imageUrl: null } }]);

    act(() => result.current.setSetId('new'));
    await waitFor(() => expect(result.current.printings).toHaveLength(1));
    act(() => result.current.setSetId(''));
    await waitFor(() =>
      expect(result.current.printings).toMatchObject([
        { catalog: { imageUrl: 'https://assets.tcgdex.net/en/old/4' } },
      ]),
    );
  });

  it('recovers from an outage', async () => {
    vi.spyOn(catalogProvider, 'listCards').mockRejectedValueOnce(new Error('Offline'));
    vi.spyOn(catalogProvider, 'listSets').mockRejectedValueOnce(new Error('Offline'));
    const { result } = setup({ query: 'sparkit' });
    await waitFor(() => expect(result.current.hasError).toBe(true));
    await waitFor(() => expect(catalogProvider.listCards).toHaveBeenCalled());

    act(() => result.current.retry());
    await waitFor(() => expect(result.current.printings).toHaveLength(3));
  });
});
