import { describe, expect, it } from 'vitest';

import { RevisionConflictError } from '@features/binder/data/RevisionConflictError';
import { createSupabaseStub } from '@features/binder/testing/createSupabaseStub';

import { testDesign, testLayer } from '../testing/designFixture';
import { createDesignRepository } from './createDesignRepository';

const { framing, ...columns } = testDesign;
const row = { ...columns, ...framing };

const setup = (status: number, body?: unknown) => {
  const stub = createSupabaseStub(status, body);
  return { ...stub, repository: createDesignRepository(stub.getClient) };
};

describe('createDesignRepository', () => {
  it('lists the designs of one binder', async () => {
    const { readRequest, repository } = setup(200, [row]);

    expect(await repository.list('binder')).toEqual([testDesign]);
    expect(readRequest().url.searchParams.get('binder_id')).toBe('eq.binder');
    expect(readRequest().url.searchParams.get('order')).toBe('created_at.asc');
  });

  it('reads layers and designs stored before layers existed', async () => {
    const layers = [testLayer];
    const current = setup(200, [{ ...row, layers }]);
    expect(await current.repository.list('binder')).toEqual([{ ...testDesign, layers }]);

    const olderRow = { ...row, layers: undefined };
    const older = setup(200, [olderRow]);
    expect(await older.repository.list('binder')).toEqual([testDesign]);
  });

  it('saves flat settings and returns the new revision', async () => {
    const { readRequest, repository } = setup(200, 2);

    expect(await repository.save(testDesign)).toEqual({ ...testDesign, revision: 2 });
    expect(readRequest().url.pathname).toBe('/rest/v1/rpc/save_face_design');
    expect(readRequest().body).toEqual({ design: row });
  });

  it('removes one design', async () => {
    const { readRequest, repository } = setup(204);
    await repository.remove('design');

    expect(readRequest().method).toBe('DELETE');
    expect(readRequest().url.searchParams.get('id')).toBe('eq.design');
  });

  it('separates conflicts from other failures', async () => {
    const conflict = setup(409, { code: 'PT409', message: 'Conflict' });
    const denied = setup(401, { code: '42501', message: 'Denied' });

    await expect(conflict.repository.save(testDesign)).rejects.toBeInstanceOf(
      RevisionConflictError,
    );
    await expect(denied.repository.save(testDesign)).rejects.toMatchObject({
      code: '42501',
    });
    await expect(denied.repository.list('binder')).rejects.toMatchObject({
      code: '42501',
    });
    await expect(denied.repository.remove('face')).rejects.toMatchObject({
      code: '42501',
    });
  });
});
