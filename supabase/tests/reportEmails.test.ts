import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { createAccountContent } from '../testing/createAccountContent';
import type { TestDatabase } from '../testing/createTestDatabase';
import { createTestDatabase } from '../testing/createTestDatabase';

// Stands in for Supabase Vault and pg_net, which the test database does not have.
const SERVICES = `
  create schema vault;
  create table vault.decrypted_secrets (name text primary key, decrypted_secret text);
  create schema net;
  create table net.requests (url text, headers jsonb, body jsonb);
  create function net.http_post(url text, headers jsonb, body jsonb)
  returns bigint language sql as $$
    insert into net.requests values (url, headers, body);
    select 1::bigint
  $$;`;
const SETTINGS = {
  report_email_api_key: 'key',
  report_email_from: 'alerts@example.com',
  report_email_site: 'https://example.com/',
  report_email_to: 'admin@example.com',
};

let database: TestDatabase;
let token: string;
let binderId: string;

const report = () =>
  database.runAs(null, (transaction) =>
    transaction.query(`select report_shared_binder($1, 'personal', 'Private words')`, [
      token,
    ]),
  );
const listRequests = async () =>
  (await database.admin.query('select * from net.requests')).rows;
const saveSettings = async (settings: Readonly<Record<string, string>>) => {
  for (const [name, value] of Object.entries(settings)) {
    const sql = 'insert into vault.decrypted_secrets values ($1, $2)';
    await database.admin.query(sql, [name, value]);
  }
};
const countReports = async () => {
  const sql = 'select id from moderation.reports where binder_id = $1';
  return (await database.admin.query(sql, [binderId])).rows.length;
};

beforeAll(async () => {
  database = await createTestDatabase();
});
beforeEach(async () => {
  await database.admin.exec(
    'drop schema if exists vault cascade; drop schema if exists net cascade;',
  );
  const content = await createAccountContent(database, 'Reported');
  binderId = content.binder.id;
  token = content.token;
});

describe('report emails', () => {
  it('sends one email until the reports of a binder are decided', async () => {
    await database.admin.exec(SERVICES);
    await saveSettings(SETTINGS);
    await report();
    await report();

    expect(await listRequests()).toEqual([
      {
        url: 'https://api.resend.com/emails',
        headers: { Authorization: 'Bearer key', 'Content-Type': 'application/json' },
        body: {
          from: 'alerts@example.com',
          to: 'admin@example.com',
          subject: 'BinderCraft: a shared binder was reported',
          text: 'Reason: personal\nReview it at https://example.com/admin/reports',
        },
      },
    ]);

    await database.admin.query('select moderation.dismiss_reports($1)', [binderId]);
    await report();
    expect(await listRequests()).toHaveLength(2);
  });

  it('stores the report when a setting is missing', async () => {
    await database.admin.exec(SERVICES);
    await saveSettings({ report_email_api_key: 'key' });
    await report();

    expect(await listRequests()).toEqual([]);
    expect(await countReports()).toBe(1);
  });

  it('stores the report when sending fails', async () => {
    await report();

    expect(await countReports()).toBe(1);
  });
});
