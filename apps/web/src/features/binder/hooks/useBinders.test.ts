import { waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { binderRepository } from '../data/binderRepository';
import { renderFeatureHook } from '../testing/renderFeature';
import { useBinders } from './useBinders';

beforeEach(() => localStorage.clear());

describe('useBinders', () => {
  it('loads saved binders', async () => {
    await binderRepository.save({ ...buildBinder(), revision: 0 });
    const { result } = renderFeatureHook(() => useBinders());

    await waitFor(() => expect(result.current.data).toHaveLength(1));
  });
});
