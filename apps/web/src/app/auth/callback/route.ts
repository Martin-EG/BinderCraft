import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { createRequestClient } from '@features/auth/data/createRequestClient';
import { getSafePath } from '@features/auth/data/getSafePath';

export const GET = async (request: NextRequest): Promise<NextResponse> => {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get('code');
  const { applySession, client } = createRequestClient(request);
  const isSignedIn =
    code !== null && !(await client.auth.exchangeCodeForSession(code)).error;
  const path = isSignedIn ? getSafePath(searchParams.get('next')) : '/login?error=link';

  return applySession(NextResponse.redirect(new URL(path, request.url)));
};
