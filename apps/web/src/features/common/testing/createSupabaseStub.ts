import { createClient } from '@supabase/supabase-js';
import { vi } from 'vitest';

export const createSupabaseStub = (status: number, body?: unknown) => {
  const rowCount: Record<string, string> = Array.isArray(body)
    ? { 'Content-Range': `*/${body.length}` }
    : {};
  const request = vi.fn<typeof fetch>().mockImplementation(
    async () =>
      new Response(body === undefined ? null : JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json', ...rowCount },
      }),
  );
  const client = createClient('http://localhost:1', 'public', {
    auth: { persistSession: false },
    global: { fetch: request },
  });
  const readRequest = () => {
    const [url, options] = request.mock.lastCall ?? [];
    return {
      body: options?.body ? JSON.parse(String(options.body)) : undefined,
      method: options?.method,
      url: new URL(String(url)),
    };
  };

  return { getClient: () => client, readRequest, request };
};
