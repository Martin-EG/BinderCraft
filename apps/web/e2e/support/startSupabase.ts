import type { IncomingMessage } from 'node:http';
import { createServer } from 'node:http';

import { createTestDatabase } from '@bindercraft/database/testing';

import { supabaseUrl } from './config';
import { createAuthService } from './createAuthService';
import { createRestService } from './createRestService';
import { createStorageService } from './createStorageService';

const readBytes = async (request: IncomingMessage): Promise<Buffer> => {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
};

const startSupabase = async () => {
  const database = await createTestDatabase();
  const auth = createAuthService(database);
  const handleRest = createRestService(database);
  const handleStorage = createStorageService(database);

  const server = createServer(async (incoming, outgoing) => {
    outgoing.setHeader('Access-Control-Allow-Origin', '*');
    outgoing.setHeader('Access-Control-Allow-Headers', '*, Authorization');
    outgoing.setHeader('Access-Control-Allow-Methods', '*');
    outgoing.setHeader('Access-Control-Expose-Headers', 'Content-Range');
    if (incoming.method === 'OPTIONS') {
      outgoing.writeHead(204).end();
      return;
    }
    const bytes = await readBytes(incoming);
    const target = {
      headers: Object.fromEntries(
        Object.entries(incoming.headers).map(([name, value]) => [name, String(value)]),
      ),
      method: incoming.method ?? 'GET',
      token: incoming.headers.authorization?.replace('Bearer ', '') ?? null,
      url: new URL(incoming.url ?? '/', supabaseUrl),
    };
    if (target.url.pathname.startsWith('/storage/')) {
      const contentType = incoming.headers['content-type'] ?? '';
      const response = await handleStorage(
        { ...target, bytes, contentType },
        auth.getUserId(target.token),
      );
      outgoing.writeHead(response.status, { 'Content-Type': response.contentType });
      outgoing.end(response.bytes);
      return;
    }
    const request = { ...target, body: bytes.length ? JSON.parse(String(bytes)) : {} };
    const { body, headers, status } = request.url.pathname.startsWith('/rest/')
      ? await handleRest(request, auth.getUserId(request.token))
      : await auth.handle(request);
    outgoing.writeHead(status, { 'Content-Type': 'application/json', ...headers });
    outgoing.end(body === undefined ? undefined : JSON.stringify(body));
  });
  await new Promise<void>((resolve) => {
    server.listen(Number(new URL(supabaseUrl).port), resolve);
  });

  return async () => {
    server.closeAllConnections();
    server.close();
    await database.admin.close();
  };
};

export default startSupabase;
