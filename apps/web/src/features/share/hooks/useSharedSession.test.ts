import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';

import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { testShared } from '../testing/sharedFixture';
import { useSharedSession } from './useSharedSession';

it('opens without editing and keeps the page when content is renewed', () => {
  const { rerender, result, unmount } = renderHook(
    ({ binder }) => useSharedSession(binder),
    { initialProps: { binder: testShared.binder } },
  );
  expect(result.current).toBe(true);
  expect(useWorkspaceStore.getState().isReadOnly).toBe(true);

  act(() => useWorkspaceStore.getState().goToSpread(1));
  rerender({ binder: { ...testShared.binder, name: 'Renamed' } });
  expect(useWorkspaceStore.getState()).toMatchObject({
    session: { savedBinder: { name: 'Renamed' } },
    spreadIndex: 1,
  });

  unmount();
  expect(useWorkspaceStore.getState()).toMatchObject({
    isReadOnly: false,
    session: null,
  });
});
