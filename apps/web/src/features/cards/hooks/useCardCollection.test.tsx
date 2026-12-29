import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { CardCollection } from '../types/collection';
import { CardCollectionContext, useCardCollection } from './useCardCollection';

afterEach(() => vi.restoreAllMocks());

describe('useCardCollection', () => {
  it('requests the cards of the provider', () => {
    const collection: CardCollection = {
      cards: undefined,
      cardsById: new Map(),
      isError: false,
      isLoadingPhotos: false,
      isPending: true,
      isSuccess: false,
      photoUrls: {},
      requestCards: vi.fn(),
    };
    const wrapper = ({ children }: { readonly children: ReactNode }) => (
      <CardCollectionContext value={collection}>{children}</CardCollectionContext>
    );
    const { result } = renderHook(() => useCardCollection(), { wrapper });

    expect(result.current).toBe(collection);
    expect(collection.requestCards).toHaveBeenCalledOnce();
  });

  it('explains a missing provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => renderHook(() => useCardCollection())).toThrow('CardCollectionProvider');
  });
});
