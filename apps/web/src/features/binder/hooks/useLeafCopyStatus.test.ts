import { useMutation } from '@tanstack/react-query';
import { act, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderFeatureHook } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { binderKeys } from './binderKeys';
import { useLeafCopyStatus } from './useLeafCopyStatus';

it('reports running copies and the outcome of the last one', async () => {
  useWorkspaceStore.getState().open(buildBinder());
  const { promise, reject } = Promise.withResolvers<null>();
  const { result } = renderFeatureHook(() => ({
    copy: useMutation({
      mutationKey: binderKeys.leafCopy('binder'),
      mutationFn: (copying: Promise<null>) => copying,
    }),
    status: useLeafCopyStatus(),
  }));
  expect(result.current.status).toEqual({
    hasError: false,
    isCopying: false,
    isFaceCopy: false,
  });

  act(() => result.current.copy.mutate(promise));
  await waitFor(() => expect(result.current.status.isCopying).toBe(true));
  reject(new Error('Offline'));
  await waitFor(() =>
    expect(result.current.status).toEqual({
      hasError: true,
      isCopying: false,
      isFaceCopy: false,
    }),
  );

  act(() => result.current.copy.mutate(Promise.resolve(null)));
  await waitFor(() => expect(result.current.copy.isSuccess).toBe(true));
  expect(result.current.status.hasError).toBe(false);
});
