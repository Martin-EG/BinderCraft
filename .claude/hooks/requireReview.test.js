import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const HOOK_PATH = fileURLToPath(new URL('./requireReview.js', import.meta.url));

let repository;

const runGit = (...args) =>
  execFileSync('git', args, { cwd: repository, encoding: 'utf8' }).trim();

const commit = () =>
  runGit(
    '-c',
    'user.name=Test',
    '-c',
    'user.email=test@example.com',
    '-c',
    'commit.gpgsign=false',
    'commit',
    '--allow-empty',
    '-m',
    'chore(ci): Add commit',
  );

const approve = () =>
  writeFileSync(
    resolve(repository, runGit('rev-parse', '--git-path', 'review-approved')),
    `${runGit('rev-parse', 'HEAD')}\n`,
  );

const runHook = (command) =>
  spawnSync(process.execPath, [HOOK_PATH], {
    encoding: 'utf8',
    input: JSON.stringify({ cwd: repository, tool_input: { command } }),
  });

describe('requireReview', () => {
  beforeEach(() => {
    repository = mkdtempSync(join(tmpdir(), 'require-review-'));
    runGit('init', '--quiet', '--initial-branch=main');
    commit();
  });

  afterEach(() => rmSync(repository, { force: true, recursive: true }));

  it.each([
    'gh pr create --fill',
    'gh pr new --fill',
    'git push && gh pr create',
    'git push\ngh pr create',
    'GH_PAGER=cat gh pr create',
    'url=$(gh pr create --fill)',
  ])('blocks %j without an approval', (command) => {
    const { status, stderr } = runHook(command);

    expect(status).toBe(2);
    expect(stderr).toContain('Run the deliver skill first');
  });

  it('allows a pull request for the approved commit', () => {
    approve();

    expect(runHook('gh pr create --fill').status).toBe(0);
  });

  it('blocks a commit added after the approval', () => {
    approve();
    commit();

    expect(runHook('gh pr create --fill').status).toBe(2);
  });

  it.each(['pnpm test', 'gh pr view', 'grep "gh pr create" CLAUDE.md'])(
    'ignores %j',
    (command) => {
      expect(runHook(command).status).toBe(0);
    },
  );
});
