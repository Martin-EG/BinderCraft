import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { saveWorkspace } from '../data/saveWorkspace';
import { createRepositoryStub } from '../testing/createRepositoryStub';
import { useUnsavedChangesWarning } from './useUnsavedChangesWarning';

const isLeavingBlocked = () => {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
};

beforeEach(() => useWorkspaceStore.getState().open(buildBinder([{}, {}])));

describe('useUnsavedChangesWarning', () => {
  it('warns only while changes are unsaved', async () => {
    renderHook(() => useUnsavedChangesWarning());
    expect(isLeavingBlocked()).toBe(false);

    act(() =>
      useWorkspaceStore
        .getState()
        .execute({ type: 'moveLeaf', leafId: 'leaf-0', toIndex: 1 }),
    );
    expect(isLeavingBlocked()).toBe(true);

    await act(() => saveWorkspace(createRepositoryStub()));
    expect(isLeavingBlocked()).toBe(false);
  });
});
