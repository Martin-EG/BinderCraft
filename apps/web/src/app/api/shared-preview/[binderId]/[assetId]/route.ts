import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

import { createVisitorClient } from '@features/share/data/createVisitorClient';
import { parsePreviewCookie, PREVIEW_COOKIE } from '@features/share/data/previewCookie';
import { readSharedPreview } from '@features/share/data/readSharedPreview';

interface PreviewContext {
  readonly params: Promise<{ readonly assetId: string; readonly binderId: string }>;
}

// Owners can store a file under any type, so only pictures are passed on.
const PICTURE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const refuse = (status: number): NextResponse =>
  new NextResponse(null, { headers: { 'Cache-Control': 'no-store' }, status });

export const GET = async (
  request: NextRequest,
  { params }: PreviewContext,
): Promise<NextResponse> => {
  const { data: assetId } = z.uuid().safeParse((await params).assetId);
  const access = parsePreviewCookie(request.cookies.get(PREVIEW_COOKIE)?.value);
  if (!assetId || !access) return refuse(404);
  try {
    const client = createVisitorClient(access.token);
    const preview = await readSharedPreview(client, access.ownerId, assetId);
    if (!preview || !PICTURE_TYPES.has(preview.type)) return refuse(404);
    return new NextResponse(preview, {
      headers: { 'Cache-Control': 'private, max-age=600', 'Content-Type': preview.type },
    });
  } catch {
    return refuse(502);
  }
};
