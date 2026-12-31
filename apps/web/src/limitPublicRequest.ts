import { NextResponse } from 'next/server';

import { createRateLimiter } from '@features/common/data/createRateLimiter';
import { getVisitorAddress } from '@features/common/data/getVisitorAddress';
import type { RequestRule } from '@features/common/types/requestLimit';
import { PREVIEW_PATH } from '@features/share/data/createPreviewUrl';

const MINUTE = 60_000;
// Below the 120 views of one link, so that one address cannot use them all up.
const VIEWS: RequestRule = { maxRequests: 60, scope: 'views', windowMs: MINUTE };
// One view asks for every picture of the binder at once.
const PICTURES: RequestRule = { maxRequests: 1200, scope: 'pictures', windowMs: MINUTE };
// The database takes 300 waitlist requests a minute for the whole site.
const WAITLIST: RequestRule = { maxRequests: 10, scope: 'waitlist', windowMs: MINUTE };

const limiter = createRateLimiter();

const findRule = (pathname: string): RequestRule | null => {
  if (pathname === '/api/shared-binder') return VIEWS;
  if (pathname === '/api/waitlist') return WAITLIST;
  return pathname.startsWith(`${PREVIEW_PATH}/`) ? PICTURES : null;
};

export const limitPublicRequest = (
  pathname: string,
  headers: Headers,
): NextResponse | null => {
  const rule = findRule(pathname);
  const address = rule && getVisitorAddress(headers);
  if (!rule || !address) return null;
  const retryAfter = limiter.take(address, rule);
  if (retryAfter === null) return null;
  return NextResponse.json(
    { error: 'Too many requests. Wait a moment and try again.' },
    {
      headers: { 'Cache-Control': 'no-store', 'Retry-After': String(retryAfter) },
      status: 429,
    },
  );
};
