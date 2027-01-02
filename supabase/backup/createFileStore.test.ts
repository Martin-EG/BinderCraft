import { afterEach, describe, expect, it, vi } from 'vitest';

import { createFileStore } from './createFileStore';
import { testFile, toBytes } from './testing/createFakeSources';

const createStore = (response: Response) => {
  const request = vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal('fetch', request);
  return { request, store: createFileStore('https://project.test', 'secret') };
};

afterEach(() => vi.unstubAllGlobals());

describe('createFileStore', () => {
  it('downloads a file with the secret key', async () => {
    const { request, store } = createStore(new Response('picture'));

    await expect(store.download(testFile('u/one'))).resolves.toEqual(toBytes('picture'));
    const [url, options] = request.mock.calls[0] ?? [];
    expect(String(url)).toBe('https://project.test/storage/v1/object/artwork/u/one');
    expect(new Headers(options?.headers).get('apikey')).toBe('secret');
  });

  it('uploads a file with its type and replaces a partial one', async () => {
    const { request, store } = createStore(Response.json({ Key: 'artwork/u/one' }));

    await store.upload(testFile('u/one'), toBytes('picture'));

    const headers = new Headers(request.mock.calls[0]?.[1]?.headers);
    expect(headers.get('content-type')).toBe('image/png');
    expect(headers.get('x-upsert')).toBe('true');
  });

  it.each(['download', 'upload'] as const)('reports a failed %s', async (action) => {
    const response = Response.json({ message: 'Refused' }, { status: 400 });
    const { store } = createStore(response);

    await expect(store[action](testFile('u/one'), toBytes('x'))).rejects.toThrow();
  });
});
