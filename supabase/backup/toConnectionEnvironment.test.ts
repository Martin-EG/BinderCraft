import { describe, expect, it } from 'vitest';

import { toConnectionEnvironment } from './toConnectionEnvironment';

describe('toConnectionEnvironment', () => {
  it('splits a connection address and requires encryption', () => {
    expect(
      toConnectionEnvironment('postgresql://postgres.ref:p%40ss@pooler.test:6000/db'),
    ).toEqual({
      PGDATABASE: 'db',
      PGHOST: 'pooler.test',
      PGPASSWORD: 'p@ss',
      PGPORT: '6000',
      PGSSLMODE: 'require',
      PGUSER: 'postgres.ref',
    });
  });

  it('uses the defaults for a local server', () => {
    expect(toConnectionEnvironment('postgresql://me@localhost')).toMatchObject({
      PGDATABASE: 'postgres',
      PGPORT: '5432',
      PGSSLMODE: 'prefer',
    });
  });
});
