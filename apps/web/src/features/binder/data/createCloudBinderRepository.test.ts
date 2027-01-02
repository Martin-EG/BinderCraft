import { describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { RevisionConflictError } from '@bindercraft/shared/saving';
import { createSupabaseStub } from '@features/common/testing/createSupabaseStub';

import { createBinderRow } from '../testing/createBinderRow';
import { createCloudBinderRepository } from './createCloudBinderRepository';

const id = 'b7b3f3c2-6c0f-4c51-9d0b-0a4f4f1f2a10';
const binder = { ...buildBinder([{ front: [[0, 0, 'sample-1']] }]), id };

const setup = (status: number, body?: unknown) => {
  const stub = createSupabaseStub(status, body);
  return { ...stub, repository: createCloudBinderRepository(stub.getClient) };
};

describe('createCloudBinderRepository', () => {
  it('lists complete binders by name', async () => {
    const { readRequest, repository } = setup(200, [createBinderRow(binder)]);

    expect(await repository.list()).toEqual([binder]);
    expect(readRequest().url.pathname).toBe('/rest/v1/binders');
    expect(readRequest().url.searchParams.get('order')).toBe('name.asc');
    expect(readRequest().url.searchParams.get('leaves.faces.is_current')).toBe('eq.true');
  });

  it('reads one binder or reports it missing', async () => {
    const found = setup(200, [createBinderRow(binder)]);
    expect(await found.repository.get(id)).toEqual(binder);
    expect(found.readRequest().url.searchParams.get('id')).toBe(`eq.${id}`);

    expect(await setup(200, []).repository.get(id)).toBeNull();
  });

  it('treats a malformed address as missing without a request', async () => {
    const { repository, request } = setup(200, []);

    expect(await repository.get('not-an-id')).toBeNull();
    expect(request).not.toHaveBeenCalled();
  });

  it('saves the document and returns its new revision', async () => {
    const { readRequest, repository } = setup(200, 8);

    expect(await repository.save({ ...binder, revision: 7 })).toEqual({
      ...binder,
      revision: 8,
    });
    expect(readRequest().url.pathname).toBe('/rest/v1/rpc/save_binder');
    expect(readRequest().body).toEqual({ document: { ...binder, revision: 7 } });
  });

  it('separates revision conflicts from other failures', async () => {
    const conflict = setup(409, { code: 'PT409', message: 'Revision conflict' });
    const denied = setup(401, { code: '42501', message: 'Denied' });

    await expect(conflict.repository.save(binder)).rejects.toBeInstanceOf(
      RevisionConflictError,
    );
    await expect(denied.repository.save(binder)).rejects.toMatchObject({ code: '42501' });
    await expect(denied.repository.list()).rejects.toMatchObject({ code: '42501' });
    await expect(denied.repository.get(id)).rejects.toMatchObject({ code: '42501' });
    await expect(denied.repository.remove(id)).rejects.toMatchObject({ code: '42501' });
  });

  it('deletes exactly one binder', async () => {
    const { readRequest, repository } = setup(204);
    await repository.remove(id);

    expect(readRequest().method).toBe('DELETE');
    expect(readRequest().url.searchParams.get('id')).toBe(`eq.${id}`);
  });
});
