import { NextResponse } from 'next/server';

import { createVisitorClient } from '@features/share/data/createVisitorClient';
import { reportSchema } from '@features/share/data/reportSchema';

const reply = (status: number): NextResponse => new NextResponse(null, { status });

export const POST = async (request: Request): Promise<NextResponse> => {
  const { data: report } = reportSchema.safeParse(await request.json().catch(() => null));
  if (!report) return reply(400);
  const { data: isSent, error } = await createVisitorClient(report.token).rpc(
    'report_shared_binder',
    report,
  );
  if (error) return reply(502);
  return reply(isSent === true ? 204 : 404);
};
