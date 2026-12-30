import type { PostgrestError } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import type { z } from 'zod';

import { createAnonymousClient } from '@features/auth/data/createAnonymousClient';
import { getLimitCode } from '@features/common/data/getLimitCode';
import { CONSENT_VERSION, waitlistSchema } from '@features/landing/data/waitlistSchema';

type WaitlistRequest = z.infer<typeof waitlistSchema>;
type Save = (
  request: WaitlistRequest,
) => PromiseLike<{ readonly error: PostgrestError | null }>;

const reply = (status: number): NextResponse => new NextResponse(null, { status });

const handle = async (request: Request, save: Save): Promise<NextResponse> => {
  const { data: entry } = waitlistSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!entry) return reply(400);
  // People never see this field. A program that fills it gets the usual answer.
  if (entry.trap) return reply(204);
  const { error } = await save(entry);
  if (error) return reply(getLimitCode(error) === 'requests' ? 429 : 502);
  return reply(204);
};

export const POST = (request: Request): Promise<NextResponse> =>
  handle(request, ({ email, locale }) =>
    createAnonymousClient().rpc('join_waitlist', {
      consent_version: CONSENT_VERSION,
      email,
      locale,
    }),
  );

export const DELETE = (request: Request): Promise<NextResponse> =>
  handle(request, ({ email }) =>
    createAnonymousClient().rpc('leave_waitlist', { email }),
  );
