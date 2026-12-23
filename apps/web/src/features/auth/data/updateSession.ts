import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { createRequestClient } from './createRequestClient';
import { getSessionRedirect } from './getSessionRedirect';

export const updateSession = async (
  request: NextRequest,
  headers: Headers = request.headers,
): Promise<NextResponse> => {
  const { applySession, client } = createRequestClient(request);
  const { data } = await client.auth.getClaims();
  const redirectPath = getSessionRedirect(request.nextUrl, Boolean(data?.claims));

  return applySession(
    redirectPath
      ? NextResponse.redirect(new URL(redirectPath, request.url))
      : NextResponse.next({ request: { headers } }),
  );
};
