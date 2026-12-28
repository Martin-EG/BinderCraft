import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { testToken } from '../testing/sharedFixture';
import { reportSharedBinder } from './reportSharedBinder';

const request = vi.fn<typeof fetch>();
const report = { details: 'My art', reason: 'rights' } as const;

beforeEach(() => vi.stubGlobal('fetch', request));
afterEach(() => vi.unstubAllGlobals());

it('sends the report in the body, not in the address', async () => {
  request.mockResolvedValue(new Response(null, { status: 204 }));
  await reportSharedBinder(testToken, report);

  const [url, options] = request.mock.lastCall ?? [];
  expect(url).toBe('/api/report-shared-binder');
  expect(options?.body).toBe(JSON.stringify({ ...report, token: testToken }));
});

it('reports failures', async () => {
  request.mockResolvedValue(new Response(null, { status: 502 }));

  await expect(reportSharedBinder(testToken, report)).rejects.toThrow(
    'could not be sent',
  );
});
