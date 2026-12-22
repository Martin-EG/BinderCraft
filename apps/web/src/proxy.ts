import type { NextRequest } from 'next/server';

import { updateSession } from '@features/auth/data/updateSession';

export const proxy = (request: NextRequest) => updateSession(request);

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
