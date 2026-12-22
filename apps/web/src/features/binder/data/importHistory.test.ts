import { beforeEach, describe, expect, it } from 'vitest';

import { readImportHistory, recordImport } from './importHistory';

beforeEach(() => localStorage.clear());

describe('importHistory', () => {
  it('remembers every copied record', () => {
    recordImport(localStorage, 'local-1', 'cloud-1');
    recordImport(localStorage, 'local-2', 'cloud-2');

    expect(readImportHistory(localStorage)).toEqual({
      'local-1': 'cloud-1',
      'local-2': 'cloud-2',
    });
  });

  it('starts empty when missing or damaged', () => {
    expect(readImportHistory(localStorage)).toEqual({});
    localStorage.setItem('bindercraft:imports', '{');
    expect(readImportHistory(localStorage)).toEqual({});
  });
});
