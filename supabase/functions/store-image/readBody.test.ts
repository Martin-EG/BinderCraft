import { describe, expect, it } from 'vitest';

import { readBody } from './readBody';

const createRequest = (body: BodyInit | null, headers = {}) =>
  new Request('https://files', {
    body,
    duplex: 'half',
    headers,
    method: 'POST',
  } as RequestInit);

describe('readBody', () => {
  it('reads a complete file', async () => {
    expect(await readBody(createRequest('1234'), 4)).toEqual(
      new Uint8Array([49, 50, 51, 52]),
    );
    expect(await readBody(createRequest(null), 4)).toHaveLength(0);
  });

  it('refuses an announced length without reading', async () => {
    const request = createRequest('1', { 'Content-Length': '5' });

    await expect(readBody(request, 4)).rejects.toMatchObject({ code: 'size' });
    expect(request.bodyUsed).toBe(false);
  });

  it('stops an endless file that does not announce its length', async () => {
    let sent = 0;
    const endless = new ReadableStream({
      pull: (controller) => {
        sent += 1;
        controller.enqueue(new Uint8Array(2));
      },
    });

    await expect(readBody(createRequest(endless), 4)).rejects.toMatchObject({
      code: 'size',
    });
    expect(sent).toBeLessThan(10);
  });
});
