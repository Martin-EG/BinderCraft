import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { RevisionConflictError } from '@bindercraft/shared/saving';

import { createLocalBinderRepository } from './createLocalBinderRepository';

const binder = { ...buildBinder([{ front: [[0, 0, 'card']] }]), revision: 0 };

beforeEach(() => localStorage.clear());

const binderRepository = createLocalBinderRepository(() => localStorage);

describe('createLocalBinderRepository', () => {
  it('saves, reads and removes a binder', async () => {
    const saved = await binderRepository.save(binder);

    expect(saved.revision).toBe(1);
    expect(await binderRepository.get(binder.id)).toEqual(saved);

    await binderRepository.remove(binder.id);
    expect(await binderRepository.get(binder.id)).toBeNull();
  });

  it('rejects a stale revision without overwriting', async () => {
    const saved = await binderRepository.save(binder);
    await binderRepository.save({ ...saved, name: 'Newest' });

    await expect(binderRepository.save({ ...saved, name: 'Stale' })).rejects.toThrow(
      RevisionConflictError,
    );
    expect((await binderRepository.get(binder.id))?.name).toBe('Newest');
  });

  it('does not resurrect a deleted binder', async () => {
    const saved = await binderRepository.save(binder);
    await binderRepository.remove(binder.id);

    await expect(binderRepository.save(saved)).rejects.toThrow(RevisionConflictError);
  });

  it('lists binders by name and leaves damaged records untouched', async () => {
    await binderRepository.save({ ...binder, id: 'b', name: 'Beta' });
    await binderRepository.save({ ...binder, id: 'a', name: 'Alpha' });
    localStorage.setItem('bindercraft:binder:broken', '{');
    localStorage.setItem('unrelated', 'value');

    expect((await binderRepository.list()).map(({ name }) => name)).toEqual([
      'Alpha',
      'Beta',
    ]);
    expect(localStorage.getItem('bindercraft:binder:broken')).toBe('{');
    await expect(binderRepository.get('broken')).rejects.toThrow('invalid');
  });
});
