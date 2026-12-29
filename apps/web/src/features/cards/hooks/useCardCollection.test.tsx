import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { CardCollection } from '../types/collection';
import { CardCollectionContext, useCardCollection } from './useCardCollection';

const createProvider = () => {
  const requestCards = vi.fn();
  const collection: CardCollection = {
    cards: undefined,
    cardsById: new Map(),
    isError: false,
    isLoadingPhotos: false,
    isPending: true,
    isSuccess: false,
    photoUrls: {},
    requestCards,
  };
  const wrapper = ({ children }: { readonly children: ReactNode }) => (
    <CardCollectionContext value={collection}>{children}</CardCollectionContext>
  );
  return { collection, requestCards, wrapper };
};

afterEach(() => vi.restoreAllMocks());

describe('useCardCollection', () => {
  it('requests the cards of the provider', () => {
    const { collection, requestCards, wrapper } = createProvider();
    const { result } = renderHook(() => useCardCollection(), { wrapper });

    expect(result.current).toBe(collection);
    expect(requestCards).toHaveBeenCalledOnce();
  });

  it('requests nothing for a component that does not need the cards', () => {
    const { requestCards, wrapper } = createProvider();
    renderHook(() => useCardCollection(false), { wrapper });

    expect(requestCards).not.toHaveBeenCalled();
  });

  it('explains a missing provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => renderHook(() => useCardCollection())).toThrow('CardCollectionProvider');
  });
});
