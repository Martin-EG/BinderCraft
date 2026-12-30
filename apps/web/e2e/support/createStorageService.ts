import type { TestDatabase } from '@bindercraft/database/testing';

import type { StorageRequest, StorageResponse } from './types';

type StorageHandler = (
  request: StorageRequest,
  userId: string | null,
) => Promise<StorageResponse>;

const OBJECT_PATH = '/storage/v1/object/';
const COPY = 'storage.object.copy';
const DOWNLOAD = 'storage.object.get_authenticated';
const SIGN = 'storage.object.sign_many';
const toJson = (body: unknown, status = 200): StorageResponse => ({
  bytes: Buffer.from(JSON.stringify(body)),
  contentType: 'application/json',
  status,
});

export const createStorageService = (database: TestDatabase): StorageHandler => {
  const files = new Map<string, Blob>();
  const query = async (
    userId: string | null,
    sql: string,
    values: unknown[],
    headers: StorageRequest['headers'] = {},
    operation?: string,
  ) =>
    database.runAs(
      userId,
      async (transaction) => {
        const { rows } = await transaction.query<{ name: string }>(sql, values);
        return rows.map(({ name }) => name);
      },
      headers,
      operation,
    );
  const listReadable = (
    userId: string | null,
    names: string[],
    operation: string,
    headers?: StorageRequest['headers'],
  ) =>
    query(
      userId,
      'select name from storage.objects where name = any($1)',
      [names],
      headers,
      operation,
    );

  const add = async (userId: string | null, name: string, file: Blob) => {
    await query(
      userId,
      `insert into storage.objects (bucket_id, name, metadata)
       values ('artwork', $1, jsonb_build_object('size', $2::int))`,
      [name, file.size],
    );
    files.set(name, file);
    return toJson({ Key: `artwork/${name}` });
  };

  const send = async (file: Blob | undefined): Promise<StorageResponse> =>
    file
      ? {
          bytes: Buffer.from(await file.arrayBuffer()),
          contentType: file.type,
          status: 200,
        }
      : toJson({ message: 'Object not found' }, 404);

  const upload = async (request: StorageRequest, userId: string | null, name: string) => {
    const form = await new Response(new Uint8Array(request.bytes), {
      headers: { 'Content-Type': request.contentType },
    }).formData();
    const file = form.get('');
    if (!(file instanceof Blob)) return toJson({ message: 'Missing file' }, 400);
    return add(userId, name, file);
  };

  const handle: StorageHandler = async (request, userId) => {
    const path = request.url.pathname.replace(OBJECT_PATH, '');
    const name = path.replace(/^(sign\/)?artwork\//, '');
    const readBody = () => JSON.parse(request.bytes.toString());

    if (request.method === 'GET') {
      if (path.startsWith('sign/')) return send(files.get(name));
      const [readable] = await listReadable(userId, [name], DOWNLOAD, request.headers);
      return send(readable === undefined ? undefined : files.get(readable));
    }
    if (request.method === 'DELETE') {
      const removed = await query(
        userId,
        'delete from storage.objects where name = any($1) returning name',
        [readBody().prefixes],
      );
      removed.forEach((removedName) => files.delete(removedName));
      return toJson(removed.map((removedName) => ({ name: removedName })));
    }
    if (path === 'list/artwork') {
      const { limit, prefix } = readBody();
      const names = await query(
        userId,
        `select distinct (storage.foldername(name))[2] as name from storage.objects
         where (storage.foldername(name))[1] = $1 limit $2`,
        [prefix, limit],
      );
      return toJson(names.map((folder) => ({ id: null, name: folder })));
    }
    if (path === 'copy') {
      const { destinationKey, sourceKey } = readBody();
      const [readable] = await listReadable(userId, [sourceKey], COPY);
      const file = files.get(readable ?? '');
      return file ? add(userId, destinationKey, file) : send(undefined);
    }
    if (path === 'sign/artwork') {
      const { paths } = readBody();
      const readable = await listReadable(userId, paths, SIGN, request.headers);
      return toJson(
        paths.map((requested: string) => ({
          path: requested,
          error: readable.includes(requested) ? null : 'Not found',
          signedURL: readable.includes(requested)
            ? `/object/sign/artwork/${requested}?token=test`
            : null,
        })),
      );
    }
    return upload(request, userId, name);
  };

  return async (request, userId) => {
    try {
      return await handle(request, userId);
    } catch (error) {
      const isRefused = String(error).includes('row-level security');
      const statusCode = isRefused ? '403' : '400';
      return toJson({ message: String(error), statusCode }, 400);
    }
  };
};
