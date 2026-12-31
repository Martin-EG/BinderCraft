import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const BLOCK_EXIT_CODE = 2;
const PULL_REQUEST_COMMAND = /(?:^|[;&|(\n])\s*(?:\w+=\S*\s+)*gh\s+pr\s+(?:create|new)\b/;

const runGit = (cwd, ...args) =>
  execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();

const readApprovedCommit = (cwd) => {
  const path = resolve(cwd, runGit(cwd, 'rev-parse', '--git-path', 'review-approved'));
  return existsSync(path) ? readFileSync(path, 'utf8').trim() : null;
};

const { cwd, tool_input: toolInput } = JSON.parse(readFileSync(0, 'utf8'));
const opensPullRequest = PULL_REQUEST_COMMAND.test(toolInput.command);

if (opensPullRequest && readApprovedCommit(cwd) !== runGit(cwd, 'rev-parse', 'HEAD')) {
  process.stderr.write(
    'The reviewer has not approved the current commit. Run the deliver skill first.\n',
  );
  process.exitCode = BLOCK_EXIT_CODE;
}
