import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { mockScreenWidth } from '@bindercraft/shared/testing';

import { useWorkspaceStore } from '../data/workspaceStore';
import { usePageNavigation } from './usePageNavigation';

const renderNavigation = () => renderHook(() => usePageNavigation()).result;
type Navigation = ReturnType<typeof renderNavigation>;
const getFaceIds = ({ current }: Navigation) =>
  current.pages.map(({ face }) => face?.id ?? null);

beforeEach(() => {
  useWorkspaceStore.getState().close();
  useWorkspaceStore.getState().open(buildBinder([{}, {}]));
});
afterEach(() => vi.restoreAllMocks());

describe('usePageNavigation', () => {
  it('visits every face once on a phone', () => {
    mockScreenWidth(390);
    const navigation = renderNavigation();
    expect(navigation.current).toMatchObject({ canGoBack: false, total: 4 });
    const visited = [getFaceIds(navigation)];
    while (navigation.current.canGoForward) {
      act(() => navigation.current.goForward());
      visited.push(getFaceIds(navigation));
    }

    expect(visited).toEqual([
      ['leaf-0-front'],
      ['leaf-0-back'],
      ['leaf-1-front'],
      ['leaf-1-back'],
    ]);
    act(() => navigation.current.goBack());
    expect(getFaceIds(navigation)).toEqual(['leaf-1-front']);
  });

  it('turns whole spreads on a wide screen', () => {
    mockScreenWidth(1280);
    const navigation = renderNavigation();
    expect(getFaceIds(navigation)).toEqual([null, 'leaf-0-front']);

    act(() => navigation.current.goForward());
    expect(getFaceIds(navigation)).toEqual(['leaf-0-back', 'leaf-1-front']);
    expect(navigation.current).toMatchObject({ index: 1, total: 3 });
  });

  it('shows the whole spread in 3D on a phone', () => {
    mockScreenWidth(390);
    useWorkspaceStore.getState().setView('spatial');
    const navigation = renderNavigation();

    expect(navigation.current).toMatchObject({ isPhone: true, isSinglePage: false });
    expect(navigation.current.total).toBe(3);
  });
});
