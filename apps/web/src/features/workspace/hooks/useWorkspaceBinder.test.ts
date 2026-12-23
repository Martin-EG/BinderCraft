import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { useWorkspaceStore } from '../data/workspaceStore';
import { useWorkspaceBinder } from './useWorkspaceBinder';

beforeEach(() => useWorkspaceStore.getState().close());

afterEach(() => vi.restoreAllMocks());

describe('useWorkspaceBinder', () => {
  it('returns the binder with its pinned template', () => {
    useWorkspaceStore.getState().open(buildBinder());
    const { result } = renderHook(() => useWorkspaceBinder());

    expect(result.current.binder.id).toBe('binder');
    expect(result.current.isReadOnly).toBe(false);
    expect(result.current.template.key).toBe('compact-4');
  });

  it('fails clearly without a workspace', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => renderHook(() => useWorkspaceBinder())).toThrow('open workspace');
  });
});
