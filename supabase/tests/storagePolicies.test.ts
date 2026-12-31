import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

const migrationsPath = fileURLToPath(new URL('../migrations/', import.meta.url));
const RENAMED_POLICY = /alter\s+policy\s+"[^"]+"\s+on\s+storage\.\w+\s+rename/i;

// The test database owns its tables. Supabase owns these and refuses to rename a policy.
it('renames no storage policy, which Supabase refuses', async () => {
  const names = (await readdir(migrationsPath)).toSorted();
  const files = await Promise.all(
    names.map((name) => readFile(`${migrationsPath}${name}`, 'utf8')),
  );

  expect(files.length).toBeGreaterThan(0);
  expect(names.filter((_, index) => RENAMED_POLICY.test(files[index] ?? ''))).toEqual([]);
});
