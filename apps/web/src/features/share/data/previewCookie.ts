import { z } from 'zod';

import type { PreviewAccess } from '../types/share';
import { PREVIEW_PATH } from './createPreviewUrl';
import { shareTokenSchema } from './shareTokenSchema';

const HOUR_IN_SECONDS = 3600;
const accessSchema = z.tuple([shareTokenSchema, z.uuid()]);

export const PREVIEW_COOKIE = 'shared-preview';

export const createPreviewCookie = (
  binderId: string,
  { ownerId, token }: PreviewAccess,
) => ({
  httpOnly: true,
  maxAge: HOUR_IN_SECONDS,
  name: PREVIEW_COOKIE,
  path: `${PREVIEW_PATH}/${binderId}`,
  sameSite: 'strict' as const,
  secure: process.env.NODE_ENV === 'production',
  value: `${token}.${ownerId}`,
});

export const parsePreviewCookie = (value = ''): PreviewAccess | null => {
  const { data } = accessSchema.safeParse(value.split('.'));
  return data ? { ownerId: data[1], token: data[0] } : null;
};
