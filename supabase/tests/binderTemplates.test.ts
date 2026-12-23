import { expect, it } from 'vitest';

import { binderTemplates } from '@bindercraft/domain';

import { createTestDatabase } from '../testing/createTestDatabase';

it('stores the same templates as the application', async () => {
  const { admin } = await createTestDatabase();
  const { rows } = await admin.query(
    `select key, version, row_count, column_count, max_leaves
     from public.binder_template_versions order by key`,
  );

  expect(rows).toEqual(
    binderTemplates
      .map(({ geometry, key, maxLeaves, version }) => ({
        key,
        version,
        row_count: geometry.rows,
        column_count: geometry.columns,
        max_leaves: maxLeaves,
      }))
      .toSorted((first, second) => first.key.localeCompare(second.key)),
  );
});
