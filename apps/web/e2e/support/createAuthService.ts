import type { TestDatabase } from '@bindercraft/database/testing';

import type { ApiRequest, ApiResponse, AuthService } from './types';

interface Account {
  readonly email: string;
  readonly id: string;
  isConfirmed: boolean;
  metadata: Record<string, unknown>;
  password: string;
}

const SESSION_SECONDS = 3600;
const encode = (value: unknown): string =>
  Buffer.from(JSON.stringify(value)).toString('base64url');

const toUser = ({ email, id, metadata }: Account) => ({
  id,
  email,
  aud: 'authenticated',
  role: 'authenticated',
  app_metadata: {},
  user_metadata: metadata,
  created_at: new Date().toISOString(),
});

const fail = (code: string): ApiResponse => ({
  status: 400,
  body: { code, error_code: code, msg: code },
});

export const createAuthService = (database: TestDatabase): AuthService => {
  const accounts = new Map<string, Account>();
  const sessions = new Map<string, Account>();

  const addAccount = async (
    body: ApiRequest['body'],
    isConfirmed: boolean,
    invitationCode?: string,
  ) => {
    const email = String(body.email);
    const id = await database.addUser(invitationCode);
    if (body.isInviter) {
      await database.admin.query('insert into inviters values ($1)', [id]);
    }
    if (body.storageBytes !== undefined) {
      const sql =
        'insert into limits.allowances (user_id, storage_bytes) values ($1, $2)';
      await database.admin.query(sql, [id, body.storageBytes]);
    }
    const metadata = { ...Object(body.data) };
    const password = String(body.password);
    const account = { email, id, isConfirmed, metadata, password };
    accounts.set(email, account);
    return account;
  };

  const signUp = async (body: ApiRequest['body']): Promise<ApiResponse> => {
    const { invitation_code: code } = Object(body.data);
    try {
      return { status: 200, body: toUser(await addAccount(body, false, String(code))) };
    } catch {
      return { ...fail('unexpected_failure'), status: 500 };
    }
  };

  const openSession = (account: Account | undefined): ApiResponse => {
    if (!account) return fail('invalid_credentials');
    const expiresAt = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
    const claims = { sub: account.id, exp: expiresAt, jti: crypto.randomUUID() };
    const token = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(claims)}.${encode('test')}`;
    sessions.set(token, account);
    return {
      status: 200,
      body: {
        access_token: token,
        token_type: 'bearer',
        expires_in: SESSION_SECONDS,
        expires_at: expiresAt,
        refresh_token: token,
        user: toUser(account),
      },
    };
  };

  const isDeleted = async ({ id }: Account): Promise<boolean> => {
    const sql = 'select id from auth.users where id = $1';
    return (await database.admin.query(sql, [id])).rows.length === 0;
  };

  const grantSession = async ({ body, url }: ApiRequest): Promise<ApiResponse> => {
    const grantType = url.searchParams.get('grant_type');
    if (grantType === 'refresh_token') {
      return openSession(sessions.get(String(body.refresh_token)));
    }
    if (grantType === 'pkce') {
      const account = accounts.get(String(body.auth_code));
      if (account) account.isConfirmed = true;
      return openSession(account);
    }
    const account = accounts.get(String(body.email));
    if (!account || account.password !== body.password || (await isDeleted(account)))
      return fail('invalid_credentials');
    return account.isConfirmed ? openSession(account) : fail('email_not_confirmed');
  };

  return {
    getUserId: (token) => sessions.get(token ?? '')?.id ?? null,
    handle: async (request) => {
      const { body, method, token, url } = request;
      const account = sessions.get(token ?? '');
      switch (url.pathname) {
        case '/test/accounts':
          return { status: 201, body: toUser(await addAccount(body, true)) };
        case '/test/blocked-links': {
          const sql = `select moderation.block_binder(binder_id)
            from moderation.open_reports where link = $1`;
          const { rows } = await database.admin.query(sql, [body.link]);
          return { status: rows.length > 0 ? 200 : 404, body: null };
        }
        case '/test/waitlist': {
          const sql = 'select locale from waitlist.entries where email = $1';
          const email = url.searchParams.get('email');
          return { status: 200, body: (await database.admin.query(sql, [email])).rows };
        }
        case '/auth/v1/signup':
          return signUp(body);
        case '/auth/v1/token':
          return grantSession(request);
        case '/auth/v1/recover':
          return { status: 200, body: {} };
        case '/auth/v1/logout':
          sessions.delete(token ?? '');
          return { status: 204 };
        case '/auth/v1/user':
          if (!account) return { status: 401, body: { code: 'bad_jwt', msg: 'bad_jwt' } };
          if (method === 'PUT') {
            account.password = String(body.password ?? account.password);
            account.metadata = { ...account.metadata, ...Object(body.data) };
          }
          return { status: 200, body: toUser(account) };
        default:
          return { status: 404, body: { msg: url.pathname } };
      }
    },
  };
};
