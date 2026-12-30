import { expect } from '@playwright/test';

import { supabaseUrl } from './support/config';
import { test } from './support/test';

const FAKE_PHOTO =
  '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>';

test('keeps out files that are sent without the application', async ({
  context,
  page,
}) => {
  await page.goto('/account');
  const cookies = await context.cookies();
  const session = cookies
    .filter(({ name }) => name.includes('auth-token'))
    .toSorted((first, second) => first.name.localeCompare(second.name))
    .map(({ value }) => value)
    .join('');
  const { access_token: token, user } = JSON.parse(
    Buffer.from(session.replace('base64-', ''), 'base64url').toString(),
  );
  const headers = { Authorization: `Bearer ${token}` };
  const assetId = crypto.randomUUID();
  const file = {
    name: 'photo.jpg',
    mimeType: 'image/jpeg',
    buffer: Buffer.from(FAKE_PHOTO),
  };
  const address = `/storage/v1/object/artwork/${user.id}/${assetId}/original`;

  const direct = await page.request.post(`${supabaseUrl}${address}`, {
    headers,
    multipart: { '': file },
  });
  expect(await direct.json()).toMatchObject({ statusCode: '403' });

  const checked = await page.request.post(
    `${supabaseUrl}/functions/v1/store-image?asset=${assetId}&role=original`,
    { data: file.buffer, headers: { ...headers, 'Content-Type': 'image/jpeg' } },
  );
  expect(checked.status()).toBe(415);
  expect(await checked.json()).toEqual({ code: 'type' });

  const stored = await page.request.get(`${supabaseUrl}${address}`, { headers });
  expect(stored.status()).toBe(404);
});
