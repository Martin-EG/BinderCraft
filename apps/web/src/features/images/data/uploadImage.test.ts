import type { SupabaseClient } from '@supabase/supabase-js';
import { FunctionsFetchError, FunctionsHttpError } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

import { uploadImage } from './uploadImage';

const image = new Blob(['image']);

const setup = (error: Error | null) => {
  const invoke = vi.fn(async () => ({ data: null, error }));
  const client = { functions: { invoke } } as unknown as SupabaseClient;
  return { invoke, upload: () => uploadImage(client, 'asset', 'preview', image) };
};

describe('uploadImage', () => {
  it('sends the file to the function that checks it', async () => {
    const { invoke, upload } = setup(null);
    await upload();

    expect(invoke).toHaveBeenCalledExactlyOnceWith(
      'store-image?asset=asset&role=preview',
      { body: image },
    );
  });

  it.each([
    [Response.json({ code: 'storage_full' }), 'storage_full'],
    [Response.json(null), 'unavailable'],
    [new Response('Bad gateway'), 'unavailable'],
  ])('reports why the file was refused', async (response, code) => {
    await expect(setup(new FunctionsHttpError(response)).upload()).rejects.toMatchObject({
      name: 'ImageUploadError',
      code,
    });
  });

  it('keeps connection errors', async () => {
    const error = new FunctionsFetchError(new Error('Offline'));

    await expect(setup(error).upload()).rejects.toBe(error);
  });
});
