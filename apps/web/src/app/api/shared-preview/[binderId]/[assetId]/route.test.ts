import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createVisitorClient } from '@features/share/data/createVisitorClient';
import { readSharedPreview } from '@features/share/data/readSharedPreview';
import { testToken } from '@features/share/testing/sharedFixture';

import { GET } from './route';

vi.mock('@features/share/data/createVisitorClient', () => ({
  createVisitorClient: vi.fn(),
}));
vi.mock('@features/share/data/readSharedPreview', () => ({ readSharedPreview: vi.fn() }));

const ownerId = '6f1c2f0e-3b8e-4a55-9d53-0d8f2f6f7a10';
const assetId = '0b6f4c39-6a2c-4c0e-8f0a-5f3f6a1f9b21';
const cookie = `shared-preview=${testToken}.${ownerId}`;

const open = (requestedId = assetId, cookies = cookie) =>
  GET(
    new NextRequest(`http://localhost/api/shared-preview/binder/${requestedId}`, {
      headers: { cookie: cookies },
    }),
    { params: Promise.resolve({ assetId: requestedId, binderId: 'binder' }) },
  );

beforeEach(() => {
  vi.mocked(readSharedPreview).mockReset();
});

describe('shared preview route', () => {
  it('checks the link and sends the picture for this visitor only', async () => {
    vi.mocked(readSharedPreview).mockResolvedValue(
      new Blob(['picture'], { type: 'image/webp' }),
    );
    const response = await open();

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('private, max-age=600');
    expect(response.headers.get('content-type')).toBe('image/webp');
    expect(createVisitorClient).toHaveBeenCalledWith(testToken);
    expect(vi.mocked(readSharedPreview).mock.lastCall?.slice(1)).toEqual([
      ownerId,
      assetId,
    ]);
  });

  it('answers the same way without a link, for other files and for closed links', async () => {
    expect((await open(assetId, '')).status).toBe(404);
    expect((await open('../original')).status).toBe(404);
    expect(readSharedPreview).not.toHaveBeenCalled();

    vi.mocked(readSharedPreview).mockResolvedValue(null);
    const closed = await open();
    expect(closed.status).toBe(404);
    expect(closed.headers.get('cache-control')).toBe('no-store');
  });

  it.each(['text/html', 'image/svg+xml', ''])(
    'does not pass on a file stored as "%s"',
    async (type) => {
      vi.mocked(readSharedPreview).mockResolvedValue(new Blob(['file'], { type }));
      const response = await open();

      expect(response.status).toBe(404);
      expect(await response.text()).toBe('');
    },
  );

  it('reports service failures without details', async () => {
    vi.mocked(readSharedPreview).mockRejectedValue(new Error('Secret detail'));
    const response = await open();

    expect(response.status).toBe(502);
    expect(await response.text()).toBe('');
  });
});
