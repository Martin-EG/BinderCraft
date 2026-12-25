import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { useWorkspaceStore } from '../data/workspaceStore';
import { useGoToPage } from './useGoToPage';

it('opens one page', () => {
  useWorkspaceStore.getState().open(buildBinder());
  const { result } = renderHook(() => useGoToPage());
  act(() => result.current(1));

  expect(useWorkspaceStore.getState()).toMatchObject({ side: 'left', spreadIndex: 1 });
});
