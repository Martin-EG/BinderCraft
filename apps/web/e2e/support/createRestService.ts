import type { TestDatabase } from '@bindercraft/database/testing';

import type { ApiRequest, ApiResponse } from './types';

type RestHandler = (request: ApiRequest, userId: string | null) => Promise<ApiResponse>;

const SELECT_BINDERS = `
  select coalesce(json_agg(json_build_object(
    'id', id, 'name', name, 'revision', revision, 'templateKey', template_key,
    'templateVersion', template_version, 'coverColor', cover_color,
    'coverCardId', cover_card_id, 'hasCoverTitle', has_cover_title,
    'leaves', (
      select json_agg(json_build_object(
        'id', binder_leaves.id, 'sortOrder', sort_order,
        'faces', (
          select json_agg(json_build_object(
            'id', page_faces.id, 'side', side,
            'placements', (
              select coalesce(json_agg(json_build_object(
                'id', pocket_placements.id, 'row', row_index, 'column', column_index,
                'userCardId', user_card_id, 'sampleCardKey', sample_card_key
              )), '[]') from pocket_placements where page_face_id = page_faces.id
            )
          )) from page_faces where leaf_id = binder_leaves.id and is_current
        )
      )) from binder_leaves where binder_id = binders.id
    )
  ) order by name), '[]') as result
  from binders where $1::uuid is null or id = $1`;

const SELECT_ARCHIVED = `
  select coalesce(json_agg(json_build_object('id', id)), '[]') as result
  from binders where archived_at is not null`;

const SELECT_CARDS = `
  select coalesce(json_agg(json_build_object(
    'id', id, 'name', name, 'setName', set_name, 'collectorNumber', collector_number,
    'catalogProvider', catalog_provider, 'catalogCardId', catalog_card_id,
    'catalogLanguage', catalog_language, 'catalogImageUrl', catalog_image_url,
    'game', game, 'photoAssetId', photo_asset_id, 'photoZoom', photo_zoom,
    'photoHorizontal', photo_horizontal, 'photoVertical', photo_vertical
  ) order by created_at desc, id), '[]') as result
  from (select * from user_cards order by created_at desc, id limit $1 offset $2) as page`;

const COUNT_CARDS = 'select count(*)::integer as result from user_cards';

const CARD_DETAILS = `name, set_name, collector_number, game, photo_asset_id, photo_zoom,
  photo_horizontal, photo_vertical`;

const INSERT_CARD = `
  insert into user_cards (id, ${CARD_DETAILS}, catalog_provider, catalog_card_id,
    catalog_language, catalog_image_url)
  select id, ${CARD_DETAILS}, catalog_provider, catalog_card_id,
    catalog_language, catalog_image_url
  from jsonb_populate_record(null::user_cards, $1::jsonb)
  on conflict (id) do nothing`;

const UPDATE_CARD = `
  update user_cards set (${CARD_DETAILS}) = (
    select ${CARD_DETAILS} from jsonb_populate_record(null::user_cards, $2::jsonb)
  ) where id = $1 returning id as result`;

const SELECT_DESIGNS = `
  select coalesce(json_agg(json_build_object(
    'id', id, 'faceId', page_face_id, 'assetId', asset_id, 'width', pixel_width,
    'height', pixel_height, 'region', region, 'gapMode', gap_mode, 'zoom', zoom,
    'horizontal', horizontal, 'vertical', vertical, 'layers', layers, 'revision', revision
  ) order by created_at), '[]') as result from face_designs where binder_id = $1`;

const SELECT_SHARES = `
  select coalesce(json_agg(json_build_object(
    'isActive', is_active, 'blockedAt', blocked_at
  )), '[]') as result
  from binder_shares where binder_id = $1`;

const UPDATE_SHARE = `
  update binder_shares set is_active = $2 where binder_id = $1
  returning binder_id as result`;

const SELECT_INVITERS = `
  select coalesce(json_agg(json_build_object('user_id', user_id)), '[]') as result
  from inviters`;

const SELECT_INVITATIONS = `
  select coalesce(json_agg(json_build_object(
    'code', code, 'maxUses', max_uses, 'useCount', use_count
  ) order by created_at desc), '[]') as result from invitations`;

const toErrorResponse = (error: unknown): ApiResponse => {
  const code = error instanceof Error && 'code' in error ? String(error.code) : 'unknown';
  const customStatus = /^PT(\d{3})$/.exec(code)?.[1];
  const status = code === '42501' ? 403 : Number(customStatus ?? 400);
  return { status, body: { code, message: String(error) } };
};

export const createRestService = (database: TestDatabase): RestHandler => {
  const run = (userId: string | null, sql: string, values: unknown[] = []) =>
    database.runAs(userId, async (transaction) => {
      const { rows } = await transaction.query<{ result: unknown }>(sql, values);
      return rows[0]?.result;
    });

  return async ({ body, method, url }, userId) => {
    const id = url.searchParams.get('id')?.replace('eq.', '') ?? null;
    try {
      switch (`${method} ${url.pathname.replace('/rest/v1', '')}`) {
        case 'GET /binders':
          if (url.searchParams.has('archived_at')) {
            return { status: 200, body: await run(userId, SELECT_ARCHIVED) };
          }
          return { status: 200, body: await run(userId, SELECT_BINDERS, [id]) };
        case 'PATCH /binders':
          await run(userId, 'update binders set archived_at = $2 where id = $1', [
            id,
            body.archived_at,
          ]);
          return { status: 204 };
        case 'DELETE /binders':
          await run(userId, 'delete from binders where id = $1', [id]);
          return { status: 204 };
        case 'POST /rpc/save_binder': {
          const document = JSON.stringify(body.document);
          const sql = 'select save_binder($1::jsonb) as result';
          return { status: 200, body: await run(userId, sql, [document]) };
        }
        case 'POST /rpc/stage_face_copy':
          await run(userId, 'select stage_face_copy($1, $2, $3::jsonb)', [
            body.target_face,
            body.copy_face,
            JSON.stringify(body.target_artwork),
          ]);
          return { status: 204 };
        case 'POST /rpc/discard_staged_face_copy':
          return {
            status: 200,
            body: await run(userId, 'select discard_staged_face_copy($1) as result', [
              body.copy_face,
            ]),
          };
        case 'POST /rpc/delete_account':
          await run(userId, 'select delete_account()');
          return { status: 204 };
        case 'POST /rpc/get_account_usage': {
          const sql = 'select get_account_usage() as result';
          return { status: 200, body: await run(userId, sql) };
        }
        case 'POST /rpc/is_admin':
          return { status: 200, body: await run(userId, 'select is_admin() as result') };
        case 'POST /rpc/get_moderation_queue': {
          const sql = 'select get_moderation_queue() as result';
          return { status: 200, body: await run(userId, sql) };
        }
        case 'POST /rpc/moderate_binder': {
          const sql = 'select moderate_binder($1, $2)';
          await run(userId, sql, [body.target_binder_id, body.decision]);
          return { status: 204 };
        }
        case 'GET /inviters':
          return { status: 200, body: await run(userId, SELECT_INVITERS) };
        case 'GET /invitations':
          return { status: 200, body: await run(userId, SELECT_INVITATIONS) };
        case 'DELETE /invitations': {
          const code = url.searchParams.get('code')?.replace('eq.', '');
          await run(userId, 'delete from invitations where code = $1', [code]);
          return { status: 204 };
        }
        case 'POST /rpc/create_invitation': {
          const sql = 'select create_invitation() as result';
          return { status: 200, body: await run(userId, sql) };
        }
        case 'POST /rpc/is_invitation_open': {
          const sql = 'select is_invitation_open($1) as result';
          return { status: 200, body: await run(userId, sql, [body.invitation_code]) };
        }
        case 'GET /binder_shares': {
          const binderId = url.searchParams.get('binder_id')?.replace('eq.', '');
          return { status: 200, body: await run(userId, SELECT_SHARES, [binderId]) };
        }
        case 'PATCH /binder_shares': {
          const binderId = url.searchParams.get('binder_id')?.replace('eq.', '');
          const values = [binderId, body.is_active];
          const changed = await run(userId, UPDATE_SHARE, values);
          return { status: changed ? 200 : 406, body: { binder_id: changed } };
        }
        case 'POST /rpc/share_binder': {
          const sql = 'select share_binder($1) as result';
          return { status: 200, body: await run(userId, sql, [body.target_binder_id]) };
        }
        case 'POST /rpc/get_shared_binder': {
          const sql = 'select get_shared_binder($1) as result';
          return { status: 200, body: await run(userId, sql, [body.token]) };
        }
        case 'POST /rpc/report_shared_binder': {
          const sql = 'select report_shared_binder($1, $2, $3) as result';
          const values = [body.token, body.reason, body.details];
          return { status: 200, body: await run(userId, sql, values) };
        }
        case 'POST /rpc/join_waitlist': {
          const values = [body.email, body.locale, body.consent_version];
          await run(userId, 'select join_waitlist($1, $2, $3)', values);
          return { status: 204 };
        }
        case 'POST /rpc/leave_waitlist':
          await run(userId, 'select leave_waitlist($1)', [body.email]);
          return { status: 204 };
        case 'GET /face_designs': {
          const binderId = url.searchParams.get('binder_id')?.replace('eq.', '');
          return { status: 200, body: await run(userId, SELECT_DESIGNS, [binderId]) };
        }
        case 'DELETE /face_designs':
          await run(userId, 'delete from face_designs where id = $1', [id]);
          return { status: 204 };
        case 'POST /rpc/save_face_design': {
          const design = JSON.stringify(body.design);
          const sql = 'select save_face_design($1::jsonb) as result';
          return { status: 200, body: await run(userId, sql, [design]) };
        }
        case 'GET /user_cards':
          return {
            status: 200,
            body: await run(userId, SELECT_CARDS, [
              url.searchParams.get('limit'),
              url.searchParams.get('offset') ?? 0,
            ]),
            headers: { 'Content-Range': `*/${await run(userId, COUNT_CARDS)}` },
          };
        case 'DELETE /user_cards':
          await run(userId, 'delete from user_cards where id = $1', [id]);
          return { status: 204 };
        case 'PATCH /user_cards':
          return {
            status: 200,
            body: { id: await run(userId, UPDATE_CARD, [id, JSON.stringify(body)]) },
          };
        case 'POST /user_cards':
          await run(userId, INSERT_CARD, [JSON.stringify(body)]);
          return { status: 201 };
        default:
          return { status: 404, body: { message: url.pathname } };
      }
    } catch (error) {
      return toErrorResponse(error);
    }
  };
};
