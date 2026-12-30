import { NextResponse } from 'next/server';
import { z } from 'zod';

import { getLimitCode } from '@features/common/data/getLimitCode';
import { createVisitorClient } from '@features/share/data/createVisitorClient';
import { createPreviewCookie } from '@features/share/data/previewCookie';
import { readSharedBinder } from '@features/share/data/readSharedBinder';
import { shareTokenSchema } from '@features/share/data/shareTokenSchema';

const requestSchema = z.object({ token: shareTokenSchema });

const reply = (body: unknown, status = 200): NextResponse =>
  NextResponse.json(body, { headers: { 'Cache-Control': 'no-store' }, status });

export const POST = async (request: Request): Promise<NextResponse> => {
  const { data } = requestSchema.safeParse(await request.json().catch(() => null));
  if (!data) return reply(null, 404);
  try {
    const shared = await readSharedBinder(createVisitorClient(data.token), data.token);
    if (!shared) return reply(null, 404);
    const { binderId, content, ownerId } = shared;
    const response = reply(content);
    if (ownerId) {
      response.cookies.set(createPreviewCookie(binderId, { ownerId, token: data.token }));
    }
    return response;
  } catch (error) {
    return reply(null, getLimitCode(error) ? 429 : 502);
  }
};
