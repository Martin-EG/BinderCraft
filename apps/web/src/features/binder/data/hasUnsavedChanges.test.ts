import { describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import type { WorkspaceSession } from '@features/workspace/types/workspace';

import { hasUnsavedChanges } from './hasUnsavedChanges';

const binder = buildBinder();
const session: WorkspaceSession = {
  history: { past: [], present: binder, future: [] },
  revision: 1,
  savedBinder: binder,
  failedBinder: null,
  unconfirmed: [],
};

describe('hasUnsavedChanges', () => {
  it('is false without a session or after a confirmed save', () => {
    expect(hasUnsavedChanges(null)).toBe(false);
    expect(hasUnsavedChanges(session)).toBe(false);
  });

  it('is true after an edit', () => {
    expect(hasUnsavedChanges({ ...session, savedBinder: buildBinder() })).toBe(true);
  });

  it('is true while a failed save may have reached the server', () => {
    expect(hasUnsavedChanges({ ...session, unconfirmed: [buildBinder()] })).toBe(true);
  });
});
