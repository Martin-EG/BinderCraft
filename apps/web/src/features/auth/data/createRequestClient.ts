import { createServerClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { NextRequest, NextResponse } from 'next/server';

import { getSupabaseConfig } from './getSupabaseConfig';
import { sessionCookieOptions } from './sessionCookieOptions';

interface RequestClient {
  readonly applySession: (response: NextResponse) => NextResponse;
  readonly client: SupabaseClient;
}

export const createRequestClient = (request: NextRequest): RequestClient => {
  const { publishableKey, url } = getSupabaseConfig();
  const updates: ((response: NextResponse) => void)[] = [];
  const client = createServerClient(url, publishableKey, {
    cookieOptions: sessionCookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookies, headers) => {
        updates.push((response) => {
          cookies.forEach(({ name, options, value }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([name, value]) =>
            response.headers.set(name, value),
          );
        });
      },
    },
  });

  return {
    client,
    applySession: (response) => {
      updates.forEach((update) => update(response));
      return response;
    },
  };
};
