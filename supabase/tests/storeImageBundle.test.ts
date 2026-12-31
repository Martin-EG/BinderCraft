import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { delimiter } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const toPath = (relativePath: string): string =>
  fileURLToPath(new URL(`../${relativePath}`, import.meta.url));

const readText = (relativePath: string): string =>
  readFileSync(toPath(relativePath), 'utf8');

const buildScript: string = JSON.parse(readText('package.json')).scripts.build;

describe('store-image bundle', () => {
  it('is the file that Supabase deploys', () => {
    const entrypoint = /entrypoint = "\.\/(.+)"/.exec(readText('config.toml'))?.[1] ?? '';

    expect(buildScript).toContain(`--outfile=${entrypoint}`);
    expect(existsSync(toPath(entrypoint))).toBe(true);
  });

  it('matches the source, so run the build after changing it', () => {
    const [command = '', outfile = ''] = buildScript.split(' --outfile=');
    const PATH = `${toPath('node_modules/.bin')}${delimiter}${process.env.PATH}`;
    const built = execSync(command, {
      cwd: toPath('.'),
      encoding: 'utf8',
      env: { ...process.env, PATH },
    });

    expect(readText(outfile)).toBe(built);
  });

  it('imports the installed version of the Supabase client', () => {
    const { version } = createRequire(import.meta.url)(
      '@supabase/supabase-js/package.json',
    );

    expect(buildScript).toContain(`npm:@supabase/supabase-js@${version} `);
  });
});
