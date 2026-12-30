import type { NextRequest, NextResponse } from 'next/server';

import { getSupabaseConfig } from '@features/auth/data/getSupabaseConfig';
import { updateSession } from '@features/auth/data/updateSession';
import { limitSharedRequest } from '@features/share/data/limitSharedRequest';
import { createContentPolicy } from '@features/shell/data/createContentPolicy';

const POLICY_HEADER = 'Content-Security-Policy';

export const proxy = async (request: NextRequest): Promise<NextResponse> => {
  const refusal = limitSharedRequest(request.nextUrl.pathname, request.headers);
  if (refusal) return refusal;
  const nonce = btoa(crypto.randomUUID());
  const policy = createContentPolicy({
    isDevelopment: process.env.NODE_ENV === 'development',
    nonce,
    storageUrl: getSupabaseConfig().url,
  });
  // Next.js reads the nonce for its own scripts from the policy of the request.
  const headers = new Headers(request.headers);
  headers.set(POLICY_HEADER, policy);
  headers.set('x-nonce', nonce);

  const response = await updateSession(request, headers);
  response.headers.set(POLICY_HEADER, policy);
  return response;
};

export const config = {
  matcher: ['/((?!_next/static/|_next/image$|favicon\\.ico$|icon\\.svg$).*)'],
};
