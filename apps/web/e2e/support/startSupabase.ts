import type { IncomingMessage } from 'node:http';
import { createServer } from 'node:http';

import { createTestDatabase } from '@bindercraft/database/testing';

import { supabaseUrl } from './config';
import { createAuthService } from './createAuthService';
import { createRestService } from './createRestService';

const readBody = async (request: IncomingMessage): Promise<Record<string, unknown>> => {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.from(chunk));
  const text = Buffer.concat(chunks).toString();
  return text ? JSON.parse(text) : {};
};

const startSupabase = async () => {
  const database = await createTestDatabase();
  const auth = createAuthService(database);
  const handleRest = createRestService(database);

  const server = createServer(async (incoming, outgoing) => {
    outgoing.setHeader('Access-Control-Allow-Origin', '*');
    outgoing.setHeader('Access-Control-Allow-Headers', '*, Authorization');
    outgoing.setHeader('Access-Control-Allow-Methods', '*');
    if (incoming.method === 'OPTIONS') {
      outgoing.writeHead(204).end();
      return;
    }
    const request = {
      body: await readBody(incoming),
      method: incoming.method ?? 'GET',
      token: incoming.headers.authorization?.replace('Bearer ', '') ?? null,
      url: new URL(incoming.url ?? '/', supabaseUrl),
    };
    const { body, status } = request.url.pathname.startsWith('/rest/')
      ? await handleRest(request, auth.getUserId(request.token))
      : await auth.handle(request);
    outgoing.writeHead(status, { 'Content-Type': 'application/json' });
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
