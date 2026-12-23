import { act, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { binderRepository } from '../data/binderRepository';
import { createLocalBinderRepository } from '../data/createLocalBinderRepository';
import { useLocalImport } from './useLocalImport';

beforeEach(() => localStorage.clear());

describe('useLocalImport', () => {
  it('copies browser binders once', async () => {
    const local = createLocalBinderRepository(() => localStorage);
    await local.save({ ...buildBinder(), revision: 0 });
    const { result } = renderFeatureHook(() => useLocalImport());
    await waitFor(() => expect(result.current.count).toBe(1));

    act(() => result.current.importBinders());

    await waitFor(() => expect(result.current.count).toBe(0));
    expect(await binderRepository.list()).toHaveLength(1);
    expect(await local.list()).toHaveLength(1);
  });
});
