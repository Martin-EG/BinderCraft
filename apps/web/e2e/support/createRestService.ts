import type { TestDatabase } from '@bindercraft/database/testing';

import type { ApiRequest, ApiResponse } from './types';

type RestHandler = (request: ApiRequest, userId: string | null) => Promise<ApiResponse>;

const SELECT_BINDERS = `
  select coalesce(json_agg(json_build_object(
    'id', id, 'name', name, 'revision', revision, 'templateKey', template_key,
    'templateVersion', template_version, 'coverColor', cover_color,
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
          )) from page_faces where leaf_id = binder_leaves.id
        )
      )) from binder_leaves where binder_id = binders.id
    )
  ) order by name), '[]') as result
  from binders where $1::uuid is null or id = $1`;

const SELECT_CARDS = `
  select coalesce(json_agg(json_build_object(
    'id', id, 'name', name, 'setName', set_name, 'collectorNumber', collector_number,
    'catalogProvider', catalog_provider, 'catalogCardId', catalog_card_id,
    'catalogLanguage', catalog_language, 'catalogImageUrl', catalog_image_url
  ) order by created_at desc), '[]') as result from user_cards`;

const SELECT_DESIGNS = `
  select coalesce(json_agg(json_build_object(
    'id', id, 'faceId', page_face_id, 'assetId', asset_id, 'width', pixel_width,
    'height', pixel_height, 'region', region, 'gapMode', gap_mode, 'zoom', zoom,
    'horizontal', horizontal, 'vertical', vertical, 'revision', revision
  ) order by created_at), '[]') as result from face_designs where binder_id = $1`;

const toErrorResponse = (error: unknown): ApiResponse => {
  const code = error instanceof Error && 'code' in error ? String(error.code) : 'unknown';
  const statuses: Readonly<Record<string, number>> = { '42501': 403, PT409: 409 };
  return { status: statuses[code] ?? 400, body: { code, message: String(error) } };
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
          return { status: 200, body: await run(userId, SELECT_BINDERS, [id]) };
        case 'DELETE /binders':
          await run(userId, 'delete from binders where id = $1', [id]);
          return { status: 204 };
        case 'POST /rpc/save_binder': {
          const document = JSON.stringify(body.document);
          const sql = 'select save_binder($1::jsonb) as result';
          return { status: 200, body: await run(userId, sql, [document]) };
        }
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
          return { status: 200, body: await run(userId, SELECT_CARDS) };
        case 'POST /user_cards':
          await run(
            userId,
            `insert into user_cards (id, name, set_name, collector_number,
               catalog_provider, catalog_card_id, catalog_language, catalog_image_url)
             values ($1, $2, $3, $4, $5, $6, $7, $8) on conflict (id) do nothing`,
            [
              body.id,
              body.name,
              body.set_name,
              body.collector_number,
              body.catalog_provider,
              body.catalog_card_id,
              body.catalog_language,
              body.catalog_image_url,
            ],
          );
          return { status: 201 };
        default:
          return { status: 404, body: { message: url.pathname } };
      }
    } catch (error) {
      return toErrorResponse(error);
    }
  };
};
