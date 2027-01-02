import { describe, expect, it, vi } from 'vitest';

import { testDesign } from '@features/artwork/testing/designFixture';
import { getSupabaseClient } from '@features/auth/data/getSupabaseClient';
import { createSupabaseStub } from '@features/common/testing/createSupabaseStub';
import { discardAsset } from '@features/images/data/discardAsset';

import { discardStagedFaceCopy } from './discardStagedFaceCopy';

vi.mock('@features/auth/data/getSupabaseClient');
vi.mock('@features/images/data/discardAsset', () => ({
  discardAsset: vi.fn(async () => undefined),
}));

describe('discardStagedFaceCopy', () => {
  it('removes only assets the server confirmed were still staged', async () => {
    const { getClient, readRequest } = createSupabaseStub(200, true);
    vi.mocked(getSupabaseClient).mockImplementation(getClient);

    await discardStagedFaceCopy('copy', [testDesign]);

    expect(readRequest().url.pathname).toBe('/rest/v1/rpc/discard_staged_face_copy');
    expect(readRequest().body).toEqual({ copy_face: 'copy' });
    expect(discardAsset).toHaveBeenCalledWith(testDesign.assetId);
  });

  it('keeps activated artwork', async () => {
    vi.mocked(discardAsset).mockClear();
    vi.mocked(getSupabaseClient).mockImplementation(
      createSupabaseStub(200, false).getClient,
    );

    await discardStagedFaceCopy('copy', [testDesign]);

    expect(discardAsset).not.toHaveBeenCalled();
  });
});
