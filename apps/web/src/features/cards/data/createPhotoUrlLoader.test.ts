import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { createPhotoUrlLoader, PHOTO_URL_LIFETIME } from './createPhotoUrlLoader';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it('signs only new and expired links', async () => {
  const getPreviewUrls = vi.fn(async (ids: readonly string[]) =>
    Object.fromEntries(
      ids.filter((id) => id !== 'missing').map((id) => [id, `${id}-${Date.now()}`]),
    ),
  );
  const load = createPhotoUrlLoader({ getPreviewUrls });
  const first = await load(['a']);
  vi.advanceTimersByTime(1000);

  expect(await load(['a', 'b', 'missing'])).toEqual({
    a: first.a,
    b: `b-${Date.now()}`,
  });
  expect(getPreviewUrls).toHaveBeenLastCalledWith(['b', 'missing']);

  vi.advanceTimersByTime(PHOTO_URL_LIFETIME - 1000);
  expect((await load(['a'])).a).not.toBe(first.a);
});
