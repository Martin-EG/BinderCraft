import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const WORKFLOWS = new URL('../../../../.github/workflows/', import.meta.url);
const PINNED = /^[\w.-]+\/[\w./-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+$/;

const actions = readdirSync(WORKFLOWS)
  .filter((name) => /\.ya?ml$/.test(name))
  .flatMap((name) => readFileSync(new URL(name, WORKFLOWS), 'utf8').split('\n'))
  .flatMap((line) => /\buses:\s*(.+)$/.exec(line)?.[1] ?? []);

it('chooses every action by commit and names its version', () => {
  expect(actions).not.toEqual([]);
  expect(actions.filter((action) => !PINNED.test(action))).toEqual([]);
});
