import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createSupabaseStub } from '@features/common/testing/createSupabaseStub';
import { createVisitorClient } from '@features/share/data/createVisitorClient';
import { testToken } from '@features/share/testing/sharedFixture';

import { POST } from './route';

vi.mock('@features/share/data/createVisitorClient', () => ({
  createVisitorClient: vi.fn(),
}));

const report = { details: 'My art', reason: 'rights', token: testToken };
const post = (body: string) =>
  POST(
    new Request('http://localhost/api/report-shared-binder', { method: 'POST', body }),
  );
const setup = (status: number, body: unknown) => {
  const stub = createSupabaseStub(status, body);
  vi.mocked(createVisitorClient).mockReturnValue(stub.getClient());
  return stub;
};

beforeEach(() => vi.mocked(createVisitorClient).mockReset());

describe('report route', () => {
  it('sends the report as a visitor', async () => {
    const { readRequest } = setup(200, true);

    expect((await post(JSON.stringify(report))).status).toBe(204);
    expect(createVisitorClient).toHaveBeenCalledExactlyOnceWith(testToken);
    expect(readRequest().url.pathname).toBe('/rest/v1/rpc/report_shared_binder');
    expect(readRequest().body).toEqual(report);
  });

  it('refuses malformed reports', async () => {
    expect((await post('not json')).status).toBe(400);
    expect((await post(JSON.stringify({ ...report, reason: 'spam' }))).status).toBe(400);
    expect(createVisitorClient).not.toHaveBeenCalled();
  });

  it('separates links that are off from failures', async () => {
    setup(200, false);
    expect((await post(JSON.stringify(report))).status).toBe(404);

    setup(500, { code: 'XX000', message: 'Secret detail' });
    expect((await post(JSON.stringify(report))).status).toBe(502);
  });
});
