import { describe, expect, it } from 'vitest';

import { opensPullRequest } from './opensPullRequest.js';

describe('opensPullRequest', () => {
  it.each([
    'gh pr create --fill',
    'gh pr new --fill',
    'git push && gh pr create',
    'git push\ngh pr create',
    'GH_PAGER=cat gh pr create',
    'url=$(gh pr create --fill)',
    'gh api repos/o/r/pulls -f title=x -f head=b -f base=main',
    'gh api repos/o/r/pulls -F draft=true',
    'gh api repos/o/r/pulls --raw-field title=x',
    'gh api -X POST repos/o/r/pulls --input pr.json',
    'gh api --method=POST "repos/{owner}/{repo}/pulls"',
    'gh api \\\n  repos/o/r/pulls \\\n  --input pr.json',
    'git push && url=$(gh api --input pr.json repos/o/r/pulls)',
  ])('recognizes %j', (command) => {
    expect(opensPullRequest(command)).toBe(true);
  });

  it.each([
    'pnpm test',
    'gh pr view',
    'grep "gh pr create" CLAUDE.md',
    'gh api repos/o/r/pulls',
    'gh api -X GET repos/o/r/pulls -f state=open',
    'gh api repos/o/r/pulls/53/comments',
    'gh api repos/o/r/pulls/53/comments -f body=x',
    'gh api repos/o/r/issues -f title=x',
    'gh api repos/o/r/pulls | grep -f patterns.txt',
  ])('ignores %j', (command) => {
    expect(opensPullRequest(command)).toBe(false);
  });
});
