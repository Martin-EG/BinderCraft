---
name: deliver
description: Takes a finished feature or bug fix through the reviewer agent to a pull request that is ready to merge. Use when an implementation is complete, before opening a pull request.
---

You are the builder. The `reviewer` agent judges the work.

1. Commit the work, with its tests, on a branch that follows the git workflow contract
   in `CLAUDE.md`.
2. Call the `reviewer` agent with the goal, the acceptance criteria and the base branch.
   Do not argue for the implementation.
3. On `CHANGES_REQUESTED`, fix the cause of each `BLOCKER`, commit, and ask the same
   reviewer to check the new commits. If a finding is wrong, answer with evidence.
4. After 3 rounds without approval, stop. Show the user the open findings and ask how to
   continue.
5. On `APPROVED`, push the branch. Then open the pull request in a separate command, with
   the description sections from `CLAUDE.md`. Run it with the checkout of the branch as
   the working directory, because the hook reads the approval from there.
6. Follow the pull request as `CLAUDE.md` requires. Send every later code fix through the
   reviewer before pushing it.
7. Tell the user when all checks pass. Leave the merge to the user.

Never write the approval record yourself. Only the reviewer does.
