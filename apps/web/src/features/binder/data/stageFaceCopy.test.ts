import { describe, expect, it, vi } from 'vitest';

import { getSupabaseClient } from '@features/auth/data/getSupabaseClient';
import { createSupabaseStub } from '@features/common/testing/createSupabaseStub';

import { stageFaceCopy } from './stageFaceCopy';

vi.mock('@features/auth/data/getSupabaseClient');

describe('stageFaceCopy', () => {
  it('stages a distinct identity for the destination face', async () => {
    const { getClient, readRequest } = createSupabaseStub(204);
    vi.mocked(getSupabaseClient).mockImplementation(getClient);

    await stageFaceCopy('target', 'copy', { artwork: 4 });

    expect(readRequest().url.pathname).toBe('/rest/v1/rpc/stage_face_copy');
    expect(readRequest().body).toEqual({
      target_face: 'target',
      copy_face: 'copy',
      target_artwork: { artwork: 4 },
    });
  });
});
