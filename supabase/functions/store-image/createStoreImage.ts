import { checkImage, imageLimits, ImageLoadError } from '@bindercraft/images';

import { readBody } from './readBody';
import { readTarget } from './readTarget';
import type { StoreServices } from './types/services';

const HEADERS = {
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST',
  'Access-Control-Allow-Origin': '*',
};
const FAULT_STATUS = { damaged: 422, size: 413, type: 415 } as const;

const fail = (code: string, status: number): Response =>
  Response.json({ code }, { headers: HEADERS, status });

export const createStoreImage =
  ({ getUserId, hasSpace, store }: StoreServices) =>
  async (request: Request): Promise<Response> => {
    if (request.method === 'OPTIONS') return new Response(null, { headers: HEADERS });
    if (request.method !== 'POST') return fail('method', 405);
    const target = readTarget(request.url);
    if (!target) return fail('target', 400);

    try {
      const token = request.headers.get('Authorization')?.replace(/^Bearer /i, '');
      const userId = token ? await getUserId(token) : null;
      if (!token || !userId) return fail('session', 401);
      if (!(await hasSpace(token))) return fail('storage_full', 507);

      const { assetId, role } = target;
      const bytes = await readBody(request, imageLimits[role].bytes);
      await store(`${userId}/${assetId}/${role}`, checkImage(bytes, role));
      return Response.json({ assetId }, { headers: HEADERS, status: 201 });
    } catch (error) {
      if (error instanceof ImageLoadError)
        return fail(error.code, FAULT_STATUS[error.code]);
      return fail('unavailable', 502);
    }
  };
